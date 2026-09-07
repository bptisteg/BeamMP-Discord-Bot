const { ButtonBuilder, ActionRowBuilder, ButtonStyle, StringSelectMenuBuilder, MessageFlags } = require('discord.js');
const { notificationRoles: notifRoles } = require('../UTILS/discordConstants');

const limitSelectMenuOptions = (options, maxOptions = 25) => {
    if (options.length <= maxOptions) return options;
    return options.slice(0, maxOptions);
};

async function handleOpenRemoveMenu(interaction, selectedRoles) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.member;
    if (!member) {
        return await interaction.editReply({
            content: ':x: Unable to fetch your roles.. Re-try later please',
            components: []
        });
    }

    const ownedRoles = notifRoles.filter(r => member.roles.cache.has(r.id));
    if (ownedRoles.length === 0) {
        return await interaction.editReply({
            content: ':x: You do not have any notification roles to remove.',
            components: []
        });
    }

    selectedRoles.set(interaction.user.id, []);

    const maxSelectable = Math.min(ownedRoles.length, 25);
    const selectMenu = new StringSelectMenuBuilder()
        .setCustomId('remove_notif_role')
        .setPlaceholder(ownedRoles.length === 1 ? 'Select role to remove here' : `Select roles to remove here`)
        .setMinValues(1)
        .setMaxValues(maxSelectable)
        .addOptions(
            limitSelectMenuOptions(ownedRoles.map(r => ({ label: r.label, value: r.id })))
        );

    const confirmButton = new ButtonBuilder()
        .setCustomId('confirm_remove_roles')
        .setLabel('Confirm removal')
        .setStyle(ButtonStyle.Danger)
        .setDisabled(true);

    const cancelButton = new ButtonBuilder()
        .setCustomId('cancel_remove_roles')
        .setLabel('Cancel')
        .setStyle(ButtonStyle.Secondary);

    const row1 = new ActionRowBuilder().addComponents(selectMenu);
    const row2 = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

    return await interaction.editReply({
        content: '> Select the notification roles you want to remove (you can select multiple):',
        components: [row1, row2]
    });
}

async function handleConfirmRemoveRoles(interaction, selectedRoles) {
    await interaction.deferUpdate();

    const disabledConfirm = new ButtonBuilder()
        .setCustomId('confirm_remove_roles')
        .setLabel('Confirm removal')
        .setStyle(ButtonStyle.Danger)
        .setDisabled(true);
    const disabledCancel = new ButtonBuilder()
        .setCustomId('cancel_remove_roles')
        .setLabel('Cancel')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(true);
    const row1Existing = interaction.message.components[0];
    const row2Disabled = new ActionRowBuilder().addComponents(disabledConfirm, disabledCancel);

    await interaction.editReply({
        content: '<a:Prints_dark:1416812586934206464> Removing selected roles...',
        components: [row1Existing, row2Disabled]
    });

    const userId = interaction.user.id;
    const rolesToRemove = selectedRoles.get(userId) || [];

    if (rolesToRemove.length === 0) {
        return await interaction.editReply({
            content: ':x: No roles selected for removal.',
            components: []
        });
    }

    const member = interaction.member;
    if (!member) {
        return await interaction.editReply({
            content: ':x: Unable to fetch your roles.. Re-try later please',
            components: []
        });
    }

    const removedRoles = [];
    const failedRoles = [];

    for (const roleId of rolesToRemove) {
        try {
            const role = interaction.guild.roles.cache.get(roleId);
            if (role && member.roles.cache.has(roleId)) {
                await member.roles.remove(roleId);
                removedRoles.push(role);
            } else {
                failedRoles.push(roleId);
            }
        } catch (error) {
            failedRoles.push(roleId);
        }
    }

    selectedRoles.delete(userId);
    const ownedRolesRemaining = notifRoles.filter(r => member.roles.cache.has(r.id));

    let response = '';
    if (removedRoles.length > 0) {
        response += `:white_check_mark: Successfully removed ${removedRoles.length} role(s): ${removedRoles.map(r => `<@&${r.id}>`).join(', ')}\n`;
    }
    if (failedRoles.length > 0) {
        response += `:x: Failed to remove ${failedRoles.length} role(s).\n`;
    }

    if (ownedRolesRemaining.length > 0) {
        const maxSelectable = Math.min(ownedRolesRemaining.length, 25);
        const activeSelect = new StringSelectMenuBuilder()
            .setCustomId('remove_notif_role')
            .setPlaceholder(ownedRolesRemaining.length === 1 ? 'Select role to remove' : `Select roles to remove`)
            .setMinValues(1)
            .setMaxValues(maxSelectable)
            .addOptions(
                limitSelectMenuOptions(ownedRolesRemaining.map(r => ({ label: r.label, value: r.id })))
            );

        const confirmButton = new ButtonBuilder()
            .setCustomId('confirm_remove_roles')
            .setLabel('Confirm removal')
            .setStyle(ButtonStyle.Danger)
            .setDisabled(true);
        const cancelButton = new ButtonBuilder()
            .setCustomId('cancel_remove_roles')
            .setLabel('Cancel')
            .setStyle(ButtonStyle.Secondary);

        const row1 = new ActionRowBuilder().addComponents(activeSelect);
        const row2 = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

        selectedRoles.set(userId, []);

        await interaction.editReply({
            content: response,
            components: [row1, row2],
            allowedMentions: { roles: removedRoles.map(r => r.id) }
        });
    } else {
        await interaction.editReply({
            content: response + 'You do not have any notification roles left to remove.',
            components: [],
            allowedMentions: { roles: removedRoles.map(r => r.id) }
        });
    }
}

async function handleCancelRemoveRoles(interaction, selectedRoles) {
    const userId = interaction.user.id;
    selectedRoles.delete(userId);

    const member = interaction.member;
    const ownedRoles = notifRoles.filter(r => member.roles.cache.has(r.id));

    const maxSelectable = Math.min(ownedRoles.length, 25);
    const selectMenu = new StringSelectMenuBuilder()
        .setCustomId('remove_notif_role')
        .setPlaceholder(ownedRoles.length === 1 ? 'Select role to remove' : `Select roles to remove`)
        .setMinValues(1)
        .setMaxValues(maxSelectable)
        .addOptions(
            limitSelectMenuOptions(ownedRoles.map(r => ({ label: r.label, value: r.id })))
        );

    const confirmButton = new ButtonBuilder()
        .setCustomId('confirm_remove_roles')
        .setLabel('Confirm removal')
        .setStyle(ButtonStyle.Danger)
        .setDisabled(true);

    const cancelButton = new ButtonBuilder()
        .setCustomId('cancel_remove_roles')
        .setLabel('Cancel')
        .setStyle(ButtonStyle.Secondary);

    const row1 = new ActionRowBuilder().addComponents(selectMenu);
    const row2 = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

    return await interaction.update({
        content: '> Select the notification roles you want to remove (you can select multiple):',
        components: [row1, row2]
    });
}

module.exports = {
    handleOpenRemoveMenu,
    handleConfirmRemoveRoles,
    handleCancelRemoveRoles,
    notifRoles
};
