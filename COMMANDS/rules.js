const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { logError } = require('../UTILS/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rules')
    .setDescription('Command ADMIN - Send the BeamMP rules embed.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild)
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel to send the embed to (optional, defaults to current channel)')
        .setRequired(false)),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor('#db740e')
      .setTitle('<:rules:1416808541880062124> BeamMP Community Rules')
      .setImage('https://i.imgur.com/C1WhVQu.png')
      .setThumbnail('https://cdn.discordapp.com/icons/601558901657305098/a_adec9ee43b84021a472cf8fbfcb3b221.gif?size=1024')
      .setDescription('## Welcome to the Official BeamMP server Discord!\n\nPlease make sure to respect the [**Discord Terms of Service**](https://discord.com/terms), the [**Discord Community Guidelines**](https://discord.com/guidelines), **and our own community [rules](https://docs.beammp.com/community/rules/)** to ensure a safe and enjoyable environment for everyone.\n\n### > You can always find the most up-to-date version of our rules here : [BeamMP Rules](https://docs.beammp.com/community/rules/)')
      .addFields(
        { name: '\u200B', value: 'Any violation may result in sanctions. Thank you for your understanding, and enjoy your time on BeamMP! 🤙', inline: false }
      )

    const button = new ButtonBuilder()
      .setLabel('View the Rules')
      .setStyle(ButtonStyle.Link)
      .setURL('https://docs.beammp.com/community/rules/');

    const row = new ActionRowBuilder().addComponents(button);

    const selectedChannel = interaction.options.getChannel('channel');
    const targetChannel = selectedChannel || interaction.channel;

    try {
      await targetChannel.send({ embeds: [embed], components: [row] });
      await interaction.reply({ content: `:white_check_mark: Embed sent to ${targetChannel}`, flags: MessageFlags.Ephemeral });
    } catch (error) {
      logError('Command rules', error, interaction.client);
      console.error('[COMMANDS/rules.js] Error while sending the rules embed:', error);
      await interaction.reply({ content: ':x: An error occurred while processing this action.', flags: MessageFlags.Ephemeral });
    }
  },
};