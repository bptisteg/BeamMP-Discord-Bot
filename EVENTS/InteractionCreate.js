const { Events, MessageFlags, EmbedBuilder } = require('discord.js');
const { handleRoleInteractions } = require('./roleInteractions.js');
const { handlePartnerMessageEditInteractions } = require('./partnerMessageEditInteractions.js');
const { handleFaqEAInteractions } = require('./faqEAInteractions.js');
const { logInteraction } = require('./interactionLogger.js');
const { logError } = require('../UTILS/logger.js');

// Embed response global
function createResponseEmbed(title, description, color = '#b20707') {
    return new EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor(color);
}
// Console log command executed
function sendLogEmbed(channel, commandName, user) {
    console.log(`[LOG] Command "${commandName}" executed by ${user.tag} in ${channel.name}`);
}

async function replyWithError(interaction, title) {
    const embed = createResponseEmbed(
        title,
        "> There's a problem with this command. Please try again later or inform P.M"
    );
    if (interaction.replied || interaction.deferred) {
        await interaction.editReply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    } else {
        await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
}

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {

        logInteraction(interaction);
//------------------------------------------------------------------LOGIQUE INTERACTION COMMANDS SLASH---------------------------------------
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) {
                console.log(`[ERROR] ⚠️ Command slash not found | Command : ${interaction.commandName}`);
                console.log(`In: ${interaction.guild.name} (${interaction.guild.id})`);
                console.log(`Channel: ${interaction.channel.name} (${interaction.channel.id})`);
                return;
            }

            try {
                await command.execute(interaction);
                sendLogEmbed(interaction.channel, interaction.commandName, interaction.user);
            } catch (error) {

                logError(`Command ${interaction.commandName}`, error, client);
                await replyWithError(interaction, "❌ Command Error");
            }
        }
//------------------------------------------------------------------LOGIQUE INTERACTION CONTEXT MENU---------------------------------------
        if (interaction.isUserContextMenuCommand() || interaction.isMessageContextMenuCommand()) {
            if (!client.contextMenus) {
                console.log(`[ERROR] ⚠️ Context menus collection not initialized`);
                return;
            }
            // Chercher la commande avec le bon type (2 = User, 3 = Message) pour composants v2
            const commandType = interaction.isUserContextMenuCommand() ? 2 : 3;
            const key = `${interaction.commandName}:${commandType}`;
            let contextMenu = client.contextMenus.get(key);
            // Fallback: chercher sans le type pour compatibilité avec les anciennes commandes
            if (!contextMenu) {
                contextMenu = client.contextMenus.get(interaction.commandName);
            }
            if (!contextMenu) {
                console.log(`[ERROR] ⚠️ Context menu not found | Command : ${interaction.commandName} (type: ${commandType})`);
                return;
            }

            try {
                await contextMenu.execute(interaction);
                sendLogEmbed(interaction.channel, interaction.commandName, interaction.user);
            } catch (error) {
                logError(`Context menu ${interaction.commandName}`, error, client);
                await replyWithError(interaction, "❌ Context Menu Error");
            }
        }
//------------------------------------------------------------------LOGIQUE INTERACTION BOUTONS---------------------------------------
        if (interaction.isButton()) {
            if (interaction.customId.startsWith('tickets_support_all_')) {
                const supportStatsCommand = client.contextMenus.get('Tickets Support Stats:2') || client.contextMenus.get('Tickets Support Stats');
                if (supportStatsCommand?.handleViewAllButton) {
                    try {
                        await supportStatsCommand.handleViewAllButton(interaction);
                    } catch (error) {
                        logError('Support team stats all button', error, client);
                        await replyWithError(interaction, 'Support Stats Error');
                    }
                    return;
                }
            }
            if (interaction.customId.startsWith('tickets_support_back_')) {
                const supportStatsCommand = client.contextMenus.get('Tickets Support Stats:2') || client.contextMenus.get('Tickets Support Stats');
                if (supportStatsCommand?.handleBackButton) {
                    try {
                        await supportStatsCommand.handleBackButton(interaction);
                    } catch (error) {
                        logError('Support team stats back button', error, client);
                        await replyWithError(interaction, 'Support Stats Error');
                    }
                    return;
                }
            }
            if (interaction.customId.startsWith('tickets_stats_all_')) {
                if (!client.contextMenus) {
                    console.log(`[ERROR] ⚠️ Context menus collection not initialized`);
                    return;
                }
                // Chercher la commande (peu importe le type, les deux ont les mêmes handlers avec composants v2)
                let ticketsStatsCommand = client.contextMenus.get('Tickets Moderation Stats:2') ||
                                         client.contextMenus.get('Tickets Moderation Stats:3') ||
                                         client.contextMenus.get('Tickets Moderation Stats');
                if (ticketsStatsCommand && ticketsStatsCommand.handleViewAllButton) {
                    try {
                        await ticketsStatsCommand.handleViewAllButton(interaction);
                        return;
                    } catch (error) {
                        console.error('[ERROR] ⚠️ Error handling view all tickets stats button:', error);
                        const embed = createResponseEmbed(
                            "Error",
                            "There's a problem with this button. Please try again later."
                        );
                        if (interaction.deferred) {
                            await interaction.editReply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                        } else {
                            await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                        }
                        return;
                    }
                }
            }
            if (interaction.customId.startsWith('tickets_stats_back_')) {
                if (!client.contextMenus) {
                    console.log(`[ERROR] ⚠️ Context menus collection not initialized`);
                    return;
                }
                // Chercher la commande (peu importe le type, les deux ont les mêmes handlers avec composants v2)
                let ticketsStatsCommand = client.contextMenus.get('Tickets Moderation Stats:2') ||
                                         client.contextMenus.get('Tickets Moderation Stats:3') ||
                                         client.contextMenus.get('Tickets Moderation Stats');
                if (ticketsStatsCommand && ticketsStatsCommand.handleBackButton) {
                    try {
                        await ticketsStatsCommand.handleBackButton(interaction);
                        return;
                    } catch (error) {
                        console.error('[ERROR] ⚠️ Error handling back tickets stats button:', error);
                        const embed = createResponseEmbed(
                            "Error",
                            "There's a problem with this button. Please try again later."
                        );
                        if (interaction.deferred) {
                            await interaction.editReply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                        } else {
                            await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                        }
                        return;
                    }
                }
            }
        }
//------------------------------------------------------------------LOGIQUE INTERACTION MODAL SUBMIT---------------------------------------

//------------------------------------------------------------------LOGIQUE INTERACTION BOUTONS ET ROLES---------------------------------------
        const roleHandled = await handleRoleInteractions(interaction);
        if (roleHandled) return;

        const partnerEditHandled = await handlePartnerMessageEditInteractions(interaction);
        if (partnerEditHandled) return;

        const faqHandled = await handleFaqEAInteractions(interaction);
        if (faqHandled) return;


    }
};