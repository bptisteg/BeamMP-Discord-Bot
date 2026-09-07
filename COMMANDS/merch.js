const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { logError } = require('../UTILS/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('merch')
    .setDescription('Command ADMIN - Send the BeamMP Merch Store embed.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild)
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel to send the embed to (optional, defaults to current channel)')
        .setRequired(false)),
  async execute(interaction) {

    const embed = new EmbedBuilder()
      .setColor('#db740e')
      .setURL('https://store.beammp.com/en-usd')
      .setTitle('<:merch:1416808448267522120> BeamMP Merch Store')
      .setThumbnail('https://cdn.discordapp.com/icons/601558901657305098/a_adec9ee43b84021a472cf8fbfcb3b221.gif?size=1024')
      .setImage('https://i.imgur.com/0SYKTCh.png')
      .setDescription('## 🎉 Discover Our Official Merchandise!\n\n**Show your support for BeamMP** with our __exclusive collection!__\n### <:shop:1416808437920170125> What\'s Available :\n- **Apparel** - Shirts, hoodies, jackets and more..\n- **For the Rig** - Desk mats and gaming accessories\n- **On the Go** - Mugs, water bottles and travel items\n- **Multiple Currencies** - USD, EUR, CAD, GBP, AUD and more!\n\n### > Support the BeamMP project while looking stylish! Every purchase helps us continue developing and improving BeamMP for the community :heart:')
      .addFields(
        { name: '\u200B', value: 'Ready to show your BeamMP pride? Check out our full collection below! 🚗💨', inline: false }
      )
    const button = new ButtonBuilder()
      .setLabel('Visit Store')
      .setStyle(ButtonStyle.Link)
      .setURL('https://store.beammp.com/en-usd');

    const row = new ActionRowBuilder().addComponents(button);

    const selectedChannel = interaction.options.getChannel('channel');
    const targetChannel = selectedChannel || interaction.channel;

    try {
      await targetChannel.send({ embeds: [embed], components: [row] });
      await interaction.reply({ content: `:white_check_mark: Embed sent to ${targetChannel}`, flags: MessageFlags.Ephemeral });
    } catch (error) {
      logError('Command merch', error, interaction.client);
      console.error('[COMMANDS/merch.js] Error while sending the merch embed:', error);
      await interaction.reply({ content: ':x: An error occurred while processing this action.', flags: MessageFlags.Ephemeral });
    }
  },
};
