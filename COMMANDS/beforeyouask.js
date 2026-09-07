const { SlashCommandBuilder, EmbedBuilder, MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { logError } = require('../UTILS/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('beforeyouask')
    .setDescription('Command ADMIN - Send the "Before you ask" embed.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild)
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel to send the embed to (optional, defaults to current channel)')
        .setRequired(false)),
  async execute(interaction) {

    const selectedChannel = interaction.options.getChannel('channel');
    const targetChannel = selectedChannel || interaction.channel;

    const embed = new EmbedBuilder()
      .setColor('#db740e')
      .setThumbnail('https://cdn.discordapp.com/icons/601558901657305098/a_adec9ee43b84021a472cf8fbfcb3b221.gif?size=1024')
      .setTitle('<:warn:1416808481071038617> Before you ask...')
      .setImage('https://i.imgur.com/EqNsfQk.png')
      .setDescription(
        `**To report a player, please go to https://discord.com/channels/601558901657305098/1183877581246845018**\n\n` +
        `<:books:1416808643416031293> **Read our knowledge bases** :\n` +
        `- [BeamMP documentation](https://docs.beammp.com)\n` +
        `- [FAQ (forum)](https://forum.beammp.com/c/faq/35)\n\n` +
        `<:question:1416808518463393812> **Frequently asked questions** :\n` +
        `- [How to install BeamMP?](https://docs.beammp.com/game/getting-started/)\n` +
        `- [How to create a server?](https://docs.beammp.com/server/create-a-server/)\n` +
        `- [How to port forward?](https://docs.beammp.com/server/port-forwarding/)\n` +
        `- [List of error codes](https://docs.beammp.com/game/error-codes/)\n` +
        `- [How to deactivate mods?](https://docs.beammp.com/FAQ/How-to-deactivate-mods/)\n\n` +
        `<:sup:1416807547834466467> If you're **sure** none of the above answer your question, then please create a ticket in our https://discord.com/channels/601558901657305098/1259232750200688650 channel and our support team will respond as soon as possible.\n-# <:NewLineEnd:1416811171721248901> Responses may be delayed as our staff are volunteers. We truly appreciate your patience and understanding.\n\n`
      )

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('BeamMP Documentation').setStyle(ButtonStyle.Link).setURL('https://docs.beammp.com'),
      new ButtonBuilder().setLabel('FAQ Forum').setStyle(ButtonStyle.Link).setURL('https://forum.beammp.com/c/faq/35'),
      new ButtonBuilder().setLabel('Support Channel').setStyle(ButtonStyle.Link).setURL('https://discord.com/channels/601558901657305098/1259232750200688650')
    );

    try {
      await targetChannel.send({ embeds: [embed], components: [row] });
      await interaction.reply({ content: `:white_check_mark: Embed sent to ${targetChannel}`, flags: MessageFlags.Ephemeral });
    } catch (error) {
      logError('Command beforeyouask', error, interaction.client);
      console.error('[COMMANDS/beforeyouask.js] Error while sending the FAQ embed:', error);
      await interaction.reply({ content: ':x: An error occurred whilst processing this action.', flags: MessageFlags.Ephemeral });
    }
  },
};