// Fonction pour logger les interactions dans la console
const logInteraction = (interaction) => {
    const timestamp = new Date().toISOString();
    const baseInfo = {
        'Timestamp': timestamp,
        'User': `${interaction.user.tag} (${interaction.user.id})`,
        'In': interaction.guild ? interaction.guild.name : 'DM',
        'Channel': interaction.channel ? `#${interaction.channel.name}` : 'DM'
    };

    let specificInfo = {};

    if (interaction.isButton()) {
        specificInfo = {
            'Type': 'Button',
            'Action': interaction.customId,
            'Message ID': interaction.message.id
        };
    } else if (interaction.isStringSelectMenu()) {
        specificInfo = {
            'Type': 'Dropdown',
            'Menu ID': interaction.customId,
            'Selected Value': interaction.values[0]
        };
    } else if (interaction.isModalSubmit()) {
        specificInfo = {
            'Type': 'Modal',
            'Modal ID': interaction.customId,
            'Fields': JSON.stringify(Object.fromEntries(
                interaction.fields.fields.map(field => [field.customId, field.value])
            ))
        };
    } else if (interaction.isContextMenuCommand()) {
        let targetInfo = 'N/A';
        if (interaction.targetUser) {
            targetInfo = `${interaction.targetUser.tag} (${interaction.targetUser.id})`;
        } else if (interaction.targetMessage) {
            targetInfo = `Message by ${interaction.targetMessage.author.tag} (${interaction.targetMessage.id})`;
        }
        
        specificInfo = {
            'Type': 'Context Menu',
            'Commande': interaction.commandName,
            'Target': targetInfo
        };
    } else if (interaction.isChatInputCommand()) {
        specificInfo = {
            'Type': 'Slash Command',
            'Command': interaction.commandName,
            'Options': JSON.stringify(interaction.options.data)
        };
    }

    console.log('\n----------------------------------------');
    console.log(`[INFO] NEW INTERACTION`);
    console.log('----------------------------------------');
    Object.entries(baseInfo).forEach(([key, value]) => {
        console.log(`${key}: ${value}`);
    });
    Object.entries(specificInfo).forEach(([key, value]) => {
        console.log(`${key}: ${value}`);
    });
    
    console.log('----------------------------------------\n');
};

module.exports = {
    logInteraction
};
