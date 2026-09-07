const { MessageFlags } = require('discord.js');
const { roleMap } = require('../UTILS/discordConstants');


async function handleSimpleRoleButton(interaction) {
    const roleId = roleMap[interaction.customId];
    if (!roleId) return false;

    const member = interaction.member;
    if (!member) return false;

    const role = interaction.guild.roles.cache.get(roleId);
    if (!role) {
        return await interaction.reply({
            content: ":x: Unable to fetch your roles.. Re-try later please",
            flags: MessageFlags.Ephemeral
        });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    if (member.roles.cache.has(roleId)) {
        await member.roles.remove(roleId);
        await interaction.editReply({
            content: `:white_check_mark: Role **removed** : <@&${roleId}>`,
            allowedMentions: { roles: [roleId] }
        });
    } else {
        await member.roles.add(roleId);
        await interaction.editReply({
            content: `:white_check_mark: Role **added** : <@&${roleId}>`,
            allowedMentions: { roles: [roleId] }
        });
    }

    return true;
}

module.exports = {
    handleSimpleRoleButton,
    roleMap
};
