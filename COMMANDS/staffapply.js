const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { logError } = require('../UTILS/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('staffapply')
    .setDescription('Command ADMIN - Send the BeamMP Staff Applications embed.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild)
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel to send the embed to (optional, defaults to current channel)')
        .setRequired(false)),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor('#db740e')
      .setTitle('<:staff:1416808556958843090> BeamMP Staff Applications')
      .setThumbnail('https://cdn.discordapp.com/icons/601558901657305098/a_adec9ee43b84021a472cf8fbfcb3b221.gif?size=1024')
      .setImage('https://i.imgur.com/2Ik5m1q.png')
      .setDescription(
        '*Want to become staff?*\n' +
        '### We are looking for :\n' +
        ' <:moderator:1416808592828272730> **Moderators**\n' +
        ' <:support:1416808606916939867> **Support**\n' +
        ' <:events:1416808579553300623> **Event and Community Managers**\n' +
        ' <:designer:1416808568820076625> **PR/ Media people and Designers**\n' +
        '... and a few more!\n' +

        "### In addition to your role's responsibilities, you will :\n\n" +
        '- Work closely with us to build BeamMP and shape its future\n' +
        '- Be part of a strong and communicative team\n' +
        '- Help test new features before the public gets them\n' +
        '- Get colorful ingame name tags and awesome discord roles\n' +
        '- Get to join YouTuber events\n' +
        '... and more!\n\n' +
        '> If you feel qualified, and want to become part of an awesome team building open source software and running this awesome community..\n### Apply now with the button below !\n-# <:NewLineEnd:1416811171721248901> *This button will open a web page for a Google form provided for this purpose for applications.*'
      );

    const button = new ButtonBuilder()
      .setLabel('Apply Now')
      .setStyle(ButtonStyle.Link)
      .setURL('https://forms.gle/SE7VUdKc4YhdEvgm7');

    const row = new ActionRowBuilder().addComponents(button);

    const selectedChannel = interaction.options.getChannel('channel');
    const targetChannel = selectedChannel || interaction.channel;

    try {
      await targetChannel.send({ embeds: [embed], components: [row] });
      await interaction.reply({ content: `:white_check_mark: Embed sent to ${targetChannel}`, flags: MessageFlags.Ephemeral });
    } catch (error) {
      logError('Command staffapply', error, interaction.client);
      console.error('[COMMANDS/staffapply.js] Error while sending the rules embed:', error);
      await interaction.reply({ content: ':x: An error occurred while processing this action.', flags: MessageFlags.Ephemeral });
    }
  },
};