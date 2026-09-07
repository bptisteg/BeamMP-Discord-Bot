const { ContextMenuCommandBuilder, ApplicationCommandType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags, PermissionFlagsBits } = require('discord.js');
const { getDiscordConfig } = require('../../UTILS/appConfig');
const { logError } = require('../../UTILS/logger');
const BOTS_IDS = ['722196398635745312', '1241015636361216050']; // Blacklist bots ids
const { ticketsChannelId, teamRoleId } = getDiscordConfig();
/**
 * @param {TextChannel} channel
 * @param {string} targetUserId
 * @param {number} days
 * @returns {Promise<Object>}
 */
async function analyzeTicketStats(channel, targetUserId = null, days = 30) {
    const stats = {
        total: 0,
        last30Days: 0,
        byUser: new Map(),
        allUsers: new Map()
    };

    const daysAgo = Date.now() - (days * 24 * 60 * 60 * 1000);

    try {
        const maxMessages = 500;
        let messageCount = 0;
        let lastMessageId = null;
        while (messageCount < maxMessages) {
            const options = { limit: 100 };
            if (lastMessageId) {
                options.before = lastMessageId;
            }
            const messages = await channel.messages.fetch(options);
            if (messages.size === 0) {
                break;
            }
            for (const message of messages.values()) {
                messageCount++;

                if (!message.embeds || message.embeds.length === 0) continue;

                let handledUserField = null;
                for (const embed of message.embeds) {
                    if (!embed.fields || embed.fields.length === 0) continue;

                    handledUserField = embed.fields.find(field => {
                        if (!field.name) return false;
                        const fieldNameLower = field.name.toLowerCase();
                        return fieldNameLower.includes('ticket participant') || fieldNameLower.includes('Ticket Participant');
                    });

                    if (handledUserField && handledUserField.value) break;
                }

                if (!handledUserField || !handledUserField.value) continue;

                const lines = handledUserField.value.split('\n');
                const filteredLines = lines.filter(line => {
                    return !line.toLowerCase().includes('BBeamMP Support');
                });

                const filteredValue = filteredLines.join('\n');

                const userIdMatches = [...filteredValue.matchAll(/<@!?(\d+)>/g)];

                if (userIdMatches.length === 0) {
                    continue;
                }

                for (const match of userIdMatches) {
                    const userId = match[1];

                    if (BOTS_IDS.includes(userId)) {
                        continue;
                    }

                    const currentCount = stats.allUsers.get(userId) || 0;
                    stats.allUsers.set(userId, currentCount + 1);

                    const isRecent = message.createdTimestamp >= daysAgo;
                    if (targetUserId && userId === targetUserId) {
                        stats.total++;
                        if (isRecent) stats.last30Days++;
                    }

                    if (!targetUserId) {
                        const userCount = stats.byUser.get(userId) || { total: 0, last30Days: 0 };
                        userCount.total++;
                        if (isRecent) userCount.last30Days++;
                        stats.byUser.set(userId, userCount);
                    }
                }
            }

            if (messages.size > 0) {
                lastMessageId = messages.last().id;
            } else {
                break;
            }
        }

    } catch (error) {
        throw error;
    }

    return stats;
}

/**
 * @param {Guild} guild
 * @param {string} userId
 * @param {string|string[]} roleIds
 * @returns {Promise<Date|null>}
 */
async function getRoleAssignmentDate(guild, userId, roleIds) {
    try {
        const rolesToCheck = Array.isArray(roleIds) ? roleIds : [roleIds];

        const member = await guild.members.fetch(userId).catch(() => null);
        if (!member) {
            return null;
        }

        const memberRoles = rolesToCheck.filter(roleId => member.roles.cache.has(roleId));
        if (memberRoles.length === 0) {
            return null;
        }

        let oldestDate = null;

        try {
            let before = null;
            let foundAny = false;

            for (let i = 0; i < 10; i++) {
                const auditLogs = await guild.fetchAuditLogs({
                    limit: 100,
                    type: 25,
                    before: before
                });

                if (auditLogs.entries.size === 0) break;

                for (const entry of auditLogs.entries.values()) {
                    if (entry.target?.id === userId) {
                        const changes = entry.changes || [];
                        for (const change of changes) {
                            if (change.key === '$add' && Array.isArray(change.new)) {
                                const addedRoles = change.new.map(r => r.id);
                                for (const roleId of memberRoles) {
                                    if (addedRoles.includes(roleId)) {
                                        const assignmentDate = entry.createdAt;
                                        if (!oldestDate || assignmentDate < oldestDate) {
                                            oldestDate = assignmentDate;
                                            foundAny = true;
                                        }
                                    }
                                }
                            }
                            if (change.key === 'roles' && Array.isArray(change.new)) {
                                const addedRoles = change.new.map(r => typeof r === 'string' ? r : r.id);
                                for (const roleId of memberRoles) {
                                    if (addedRoles.includes(roleId)) {
                                        const assignmentDate = entry.createdAt;
                                        if (!oldestDate || assignmentDate < oldestDate) {
                                            oldestDate = assignmentDate;
                                            foundAny = true;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                const oldestEntry = Array.from(auditLogs.entries.values()).pop();
                if (oldestEntry) {
                    before = oldestEntry.id;
                } else {
                    break;
                }
            }
        } catch (error) {
            return null;
        }

        if (!oldestDate && memberRoles.length > 0) {
            return member.joinedAt;
        }

        return oldestDate;
    } catch (error) {
        return null;
    }
}

/**
 */
async function createUserStatsEmbed(user, stats, guild, isTarget = true, days = 30, teamRoleIds = null, teamLabel = 'Moderation Team', groupLabel = 'Moderation') {


    const embed = new EmbedBuilder()
        .setColor('#eb7d4e')

    if (isTarget && user) {
        embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));

        let description = `Ticket ${groupLabel} Statistics for **${user.tag}** - <@${user.id}>`;

        if (guild && teamRoleIds) {
            const roleAssignmentDate = await getRoleAssignmentDate(guild, user.id, teamRoleIds);
            if (roleAssignmentDate) {
                const timestamp = Math.floor(roleAssignmentDate.getTime() / 1000);
                description += `\n> **In ${teamLabel} since:** <t:${timestamp}:R>`;
            }
        }

        embed.setDescription(description);
    } else {
        embed.setDescription(`# Global ${groupLabel} Statistics for all members`);
    }

    embed.addFields(
        {
            name: 'Total :',
            value: `\`${stats.total}\` tickets handled`,
            inline: true
        },
        {
            name: `Last ${days} days :`,
            value: `\`${stats.last30Days}\` tickets handled`,
            inline: true
        }
    );

    return embed;
}

/**
 */
async function createAllUsersStatsEmbed(client, stats, days = 30, guild = null, teamRoleIds = null, teamLabel = 'Moderation Team', groupLabel = 'Moderation') {
    const sortedUsers = Array.from(stats.byUser.entries())
        .sort((a, b) => b[1].total - a[1].total)
        .slice(0, 20);

    const embed = new EmbedBuilder()
        .setColor('#eb7d4e')
        .setTitle(`Global ${groupLabel} Statistics`)
        .setDescription(`Top 20 ${groupLabel.toLowerCase()} members who handled the most tickets`)

    if (sortedUsers.length === 0) {
        embed.setDescription('No moderation statistics available.');
        return embed;
    }

    const thirtyDaysAgo = Date.now() - (days * 24 * 60 * 60 * 1000);
    const thirtyDaysAgoTimestamp = Math.floor(thirtyDaysAgo / 1000);

    let description = `**Top-performing ${groupLabel.toLowerCase()} members by tickets handled in the past 30 days** (since <t:${thirtyDaysAgoTimestamp}:D>)\n\n`;
    for (let i = 0; i < sortedUsers.length; i++) {
        const [userId, userStats] = sortedUsers[i];
        try {
            const user = await client.users.fetch(userId).catch(() => null);
            const username = user ? user.tag : `${groupLabel} member ${userId}`;
            const rank = `${i + 1}.`;
            description += `${rank} **${username}** - <@${userId}>\n`;
            description += ` ↪ Total: \`${userStats.total}\` tickets | Last ${days}d: \`${userStats.last30Days}\` tickets`;

            if (guild && teamRoleIds) {
                const roleAssignmentDate = await getRoleAssignmentDate(guild, userId, teamRoleIds);
                if (roleAssignmentDate) {
                    const timestamp = Math.floor(roleAssignmentDate.getTime() / 1000);
                    description += `\n> **In ${teamLabel} since:** <t:${timestamp}:R>`;
                }
            }

            description += `\n\n`;
        } catch (error) {
            description += `${i + 1}. ${groupLabel} member <@${userId}>: ${userStats.total} tickets\n`;
        }
    }

    // Add global statistics to description
    const totalTickets = Array.from(stats.byUser.values()).reduce((sum, s) => sum + s.total, 0);
    const totalDays = Array.from(stats.byUser.values()).reduce((sum, s) => sum + s.last30Days, 0);

    description += `## Global Moderation Statistics :\n**Total:** \`${totalTickets}\` tickets handled\n**Last ${days} days:** \`${totalDays}\` tickets handled`;

    embed.setDescription(description.length > 4096 ? description.substring(0, 4093) + '...' : description);

    return embed;
}

module.exports = {
    data: new ContextMenuCommandBuilder()
        .setName('Tickets Moderation Stats')
        .setType(ApplicationCommandType.User)
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        try {
            // Ticket channel log ID
            const ticketsChannel = await interaction.guild.channels.fetch(ticketsChannelId).catch(() => null);

            if (!ticketsChannel) {
                return await interaction.editReply({
                    embeds: [new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('Channel Not Found')
                        .setDescription(`> The channel with ID \`${ticketsChannelId}\` does not exist or I don't have access to it.\nPlease grant the permission to view the channel and send messages.`)
                    ]
                });
            }

            const targetUser = interaction.targetUser;

            await interaction.editReply({
                embeds: [new EmbedBuilder()
                    .setColor('#eb7d4e')
                    .setTitle('Recovery of statistics')
                    .setDescription('In progress... <a:Prints_dark:1416812586934206464>')
                ]
            });

            const stats = await analyzeTicketStats(ticketsChannel, targetUser.id, 30);
            const embed = await createUserStatsEmbed(targetUser, stats, interaction.guild, true, 30, teamRoleId);

            const viewAllButton = new ButtonBuilder()
                .setCustomId(`tickets_stats_all_${Date.now()}_${targetUser.id}`)
                .setLabel('View All Moderation Stats')
                .setEmoji('<:staff:1416808556958843090>')
                .setStyle(ButtonStyle.Secondary);

            const row = new ActionRowBuilder().addComponents(viewAllButton);

            await interaction.editReply({
                embeds: [embed],
                components: [row]
            });

        } catch (error) {
            logError('Tickets statistics command', error, interaction.client);
            await interaction.editReply({
                embeds: [new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('Error')
                    .setDescription(':x: An error occurred whilst processing this action.')],
                components: []
            });
        }
    },

    async handleViewAllButton(interaction) {
        await interaction.deferUpdate();

        try {
            const parts = interaction.customId.split('_');
            const targetUserId = parts.length > 4 ? parts[parts.length - 1] : null;

            const ticketsChannel = await interaction.guild.channels.fetch(ticketsChannelId).catch(() => null);

            if (!ticketsChannel) {
                return await interaction.editReply({
                    embeds: [new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('Channel Not Found')
                        .setDescription(`> The channel with ID \`${ticketsChannelId}\` does not exist or I don't have access to it.\nPlease grant the permission to view the channel and send messages.`)
                    ],
                    components: []
                });
            }

            await interaction.editReply({
                embeds: [new EmbedBuilder()
                    .setColor('#eb7d4e')
                    .setTitle('Recovery of statistics')
                    .setDescription('In progress... <a:Prints_dark:1416812586934206464>')
                ],
                components: []
            });

            const stats = await analyzeTicketStats(ticketsChannel, null, 30);
            const embed = await createAllUsersStatsEmbed(interaction.client, stats, 30, interaction.guild, teamRoleId);

            const components = [];
            if (targetUserId) {
                const backButton = new ButtonBuilder()
                    .setCustomId(`tickets_stats_back_${Date.now()}_${targetUserId}`)
                    .setLabel('Back')
                    .setEmoji('⬅️')
                    .setStyle(ButtonStyle.Secondary);

                const row = new ActionRowBuilder().addComponents(backButton);
                components.push(row);
            }

            await interaction.editReply({
                embeds: [embed],
                components: components
            });

        } catch (error) {
            logError('All tickets statistics', error, interaction.client);
            await interaction.editReply({
                embeds: [new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('Error')
                    .setDescription(':x: An error occurred whilst processing this action.')],
                components: []
            });
        }
    },

    async handleBackButton(interaction) {
        await interaction.deferUpdate();

        try {
            const parts = interaction.customId.split('_');
            const targetUserId = parts.length > 4 ? parts[parts.length - 1] : null;

            if (!targetUserId) {
                return await interaction.editReply({
                    embeds: [new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('Error')
                        .setDescription('Could not determine target user. Please try the command again.')
                    ],
                    components: []
                });
            }

            const ticketsChannel = await interaction.guild.channels.fetch(ticketsChannelId).catch(() => null);

            if (!ticketsChannel) {
                return await interaction.editReply({
                    embeds: [new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('Channel Not Found')
                        .setDescription(`> The channel with ID \`${ticketsChannelId}\` does not exist or I don't have access to it.\nPlease grant the permission to view the channel and send messages.`)
                    ],
                    components: []
                });
            }

            const targetUser = await interaction.client.users.fetch(targetUserId).catch(() => null);
            if (!targetUser) {
                return await interaction.editReply({
                    embeds: [new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('User Not Found')
                        .setDescription('The target user could not be found.')
                    ],
                    components: []
                });
            }

            await interaction.editReply({
                embeds: [new EmbedBuilder()
                    .setColor('#eb7d4e')
                    .setTitle('Recovery of statistics')
                    .setDescription('In progress... <a:Prints_dark:1416812586934206464>')
                ],
                components: []
            });

            const stats = await analyzeTicketStats(ticketsChannel, targetUserId, 30);
            const embed = await createUserStatsEmbed(targetUser, stats, interaction.guild, true, 30, teamRoleId);

            const viewAllButton = new ButtonBuilder()
                .setCustomId(`tickets_stats_all_${Date.now()}_${targetUserId}`)
                .setLabel('View All Stats')
                .setEmoji('<:staff:1416808556958843090>')
                .setStyle(ButtonStyle.Secondary);

            const row = new ActionRowBuilder().addComponents(viewAllButton);

            await interaction.editReply({
                embeds: [embed],
                components: [row]
            });

        } catch (error) {
            logError('Back tickets statistics', error, interaction.client);
            await interaction.editReply({
                embeds: [new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('Error')
                    .setDescription(':x: An error occurred whilst processing this action.')
                ],
                components: []
            });
        }
    },
    analyzeTicketStats,
    getRoleAssignmentDate,
    createUserStatsEmbed,
    createAllUsersStatsEmbed

};
