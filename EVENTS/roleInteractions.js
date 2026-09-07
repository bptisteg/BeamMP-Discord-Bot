const { handleSimpleRoleButton, roleMap } = require('./simpleRoleButtons.js');
const { handleOpenRemoveMenu, handleConfirmRemoveRoles, handleCancelRemoveRoles, notifRoles } = require('./removeRoleMenuHandler.js');
const { handleRemoveNotifRoleSelect } = require('./roleSelectMenuHandler.js');
const selectedRoles = new Map();

async function handleRoleInteractions(interaction) {
    if (!interaction.isButton() && !interaction.isStringSelectMenu()) {
        return false;
    }
    if (interaction.isButton()) {
        switch (interaction.customId) {
            case 'open_remove_menu':
                await handleOpenRemoveMenu(interaction, selectedRoles);
                return true;
            case 'confirm_remove_roles':
                await handleConfirmRemoveRoles(interaction, selectedRoles);
                return true;
            case 'cancel_remove_roles':
                await handleCancelRemoveRoles(interaction, selectedRoles);
                return true;
            default:

                if (roleMap[interaction.customId]) {
                    await handleSimpleRoleButton(interaction);
                    return true;
                }
                break;
        }
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'remove_notif_role') {
        await handleRemoveNotifRoleSelect(interaction, selectedRoles, notifRoles);
        return true;
    }
    return false;
}

module.exports = {handleRoleInteractions,selectedRoles,notifRoles,roleMap};
