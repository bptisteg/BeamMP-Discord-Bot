const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { logError } = require('../UTILS/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('faqrussia')
    .setDescription('Command ADMIN - Send the BeamMP FAQ Russian embed.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild)
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel to send the embed to (optional, defaults to current channel)')
        .setRequired(false)),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor('#db740e')
      .setTitle('🇷🇺 РУССКИЙ FAQ')
      .setImage('https://i.imgur.com/WJAboFp.png')
      .setThumbnail('https://cdn.discordapp.com/icons/601558901657305098/a_adec9ee43b84021a472cf8fbfcb3b221.gif?size=1024')
      .setDescription(`### <:wave:1416808392365838378> Добро пожаловать, русские!

Запрос, который мы получали много месяцев, — это место, где вы можете общаться на своем родном языке. Это заняло некоторое время, но мы работали над логистикой, необходимой для того, чтобы иметь возможность предоставить такое место.

Обратите внимание: в настоящее время у нас очень ограниченный русскоговорящий персонал, поэтому поддержка и модерация могут быть не такими быстрыми, как в других областях. Пожалуйста, будьте терпеливы с нашей командой.

Все стандартные правила применяются в этих областях. Смотрите <https://beammp.gg/rules> для всех правил.

Веселитесь!`)

    const selectedChannel = interaction.options.getChannel('channel');
    const targetChannel = selectedChannel || interaction.channel;

    try {
      await targetChannel.send({ embeds: [embed] });
      await interaction.reply({ content: `:white_check_mark: Embed sent to ${targetChannel}`, flags: MessageFlags.Ephemeral });
    } catch (error) {
      logError('Command faqrussia', error, interaction.client);
      console.error('[COMMANDS/faqRussia.js] Error while sending the rules embed:', error);
      await interaction.reply({ content: ':x: An error occurred while processing this action.', flags: MessageFlags.Ephemeral });
    }
  },
};


