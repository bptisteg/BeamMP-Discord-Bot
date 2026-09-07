const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { logError } = require('../UTILS/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('roles')
    .setDescription('Command ADMIN - Roles Notifications')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild)
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel to send the embed to (optional, defaults to current channel)')
        .setRequired(false)),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor('#db740e')
      .setTitle('<:notification:1416808469675114536> Notification Roles')
      .setThumbnail('https://cdn.discordapp.com/icons/601558901657305098/a_adec9ee43b84021a472cf8fbfcb3b221.gif?size=1024')
      .setImage('https://i.imgur.com/EJ2ygFM.png')
      .setDescription('### React below to receive notifications for the topics that interest you!\n- **To remove a notification role, simply click again on the corresponding button below, or use the grey button to open a menu and select which notification role you want to remove.**')
      .addFields(
        { name: '<:event:1416818050715488346> Events Notifications', value: '> Get notified whenever a new event is organised.' },
        { name: '<:settings:1416811843527381233> Miscellaneous Notifications', value: '> Receive updates about the Discord server and other announcements.' },
        { name: '<:gaming:1416811667974787113> Game Updates Notifications', value: '> Stay informed about all game updates and news.' },
        { name: '<:giveaway:1416867209741078678> Giveaway Notifications', value: '> Be alerted when giveaways are organised.' },
        { name: '<:copy:1416811567370076252> Mod Updates Notifications', value: '> Get notified for every mod update.' },
        { name: '<:X_:1416811186388734115> Twitter Notifications', value: '> Receive a ping each time we post on X (formerly Twitter).' },
        { name: '<:dollar_IDS:1416811467013099540> Merch Updates Notifications', value: '> Get notified about new merchandise and store updates.' }
      );

    const buttons = [
      new ButtonBuilder().setCustomId('role_1').setLabel('Events').setEmoji({ id: '1416818050715488346', name: 'event' }).setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('role_2').setLabel('Miscellaneous').setEmoji({ id: '1416811843527381233', name: 'settings' }).setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('role_3').setLabel('Game Updates').setEmoji({ id: '1416811667974787113', name: 'gaming' }).setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('role_4').setLabel('Giveaways').setEmoji({ id: '1416867209741078678', name: 'giveaway' }).setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('role_5').setLabel('Mod Updates').setEmoji({ id: '1416811567370076252', name: 'copy' }).setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('role_6').setLabel('Twitter').setEmoji({ id: '1416811186388734115', name: 'X_' }).setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('role_7').setLabel('Merch Updates').setEmoji({ id: '1416811467013099540', name: 'dollar_IDS' }).setStyle(ButtonStyle.Success),
    ];

    const removeButton = new ButtonBuilder()
      .setCustomId('open_remove_menu')
      .setEmoji({ id: '1406291396037705842', name: 'edit' })
      .setLabel('Remove a role')
      .setStyle(ButtonStyle.Secondary);

    const row0 = new ActionRowBuilder().addComponents(removeButton);
    const row1 = new ActionRowBuilder().addComponents(buttons.slice(0, 3));
    const row2 = new ActionRowBuilder().addComponents(buttons.slice(3, 7));

    const selectedChannel = interaction.options.getChannel('channel');
    const targetChannel = selectedChannel || interaction.channel;

    try {
      await targetChannel.send({ embeds: [embed], components: [row0, row1, row2] });
      await interaction.reply({ content: `:white_check_mark: Embed sent to ${targetChannel}`, flags: MessageFlags.Ephemeral });
    } catch (error) {
      logError('Command roles', error, interaction.client);
      console.error('[COMMANDS/roles.js] Error while sending the rules embed:', error);
      await interaction.reply({ content: ':x: An error occurred while processing this action.', flags: MessageFlags.Ephemeral });
    }
  },
};