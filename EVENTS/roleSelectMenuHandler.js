const { ButtonBuilder, ActionRowBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const limitSelectMenuOptions = (options, maxOptions = 25) => {
    if (options.length <= maxOptions) return options;
    return options.slice(0, maxOptions);
};

async function handleRemoveNotifRoleSelect(interaction, selectedRoles, notifRoles) {
    const userId = interaction.user.id;
    const selectedRoleIds = interaction.values;

    if (selectedRoleIds.length > 25) {
        return await interaction.update({
            content: ':x: You cannot select more than 25 roles at once. Please select fewer roles.',
            components: []
        });
    }

    selectedRoles.set(userId, selectedRoleIds);

    const member = interaction.member;
    const ownedRoles = notifRoles.filter(r => member.roles.cache.has(r.id));

    if (ownedRoles.length === 0) {
        return await interaction.update({
            content: ':x: You do not have any notification roles to remove.',
            components: []
        });
    }

    const disabledSelectMenu = new StringSelectMenuBuilder()
        .setCustomId('remove_notif_role_disabled')
        .setPlaceholder(`Selected ${selectedRoleIds.length} role${selectedRoleIds.length > 1 ? 's' : ''}`)
        .setDisabled(true)
        .addOptions(
            limitSelectMenuOptions(ownedRoles.map(r => ({
                label: r.label,
                value: r.id
            })))
        );

    const confirmButton = new ButtonBuilder()
        .setCustomId('confirm_remove_roles')
        .setLabel(`Confirm removal (${selectedRoleIds.length} role${selectedRoleIds.length > 1 ? 's' : ''})`)
        .setStyle(ButtonStyle.Danger)
        .setDisabled(false);

    const cancelButton = new ButtonBuilder()
        .setCustomId('cancel_remove_roles')
        .setLabel('Cancel')
        .setStyle(ButtonStyle.Secondary);

    const row1 = new ActionRowBuilder().addComponents(disabledSelectMenu);
    const row2 = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

    await interaction.update({
        content: `> Selected **${selectedRoleIds.length}** role${selectedRoleIds.length > 1 ? 's' : ''} for removal. Click "**Confirm removal**" to proceed or "**Cancel**" to start over.`,
        components: [row1, row2]
    });
}

module.exports = {
    handleRemoveNotifRoleSelect
};
