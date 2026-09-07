const { SlashCommandBuilder, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const path = require('node:path');
const { getDataDir, seedJsonIfMissing } = require('../UTILS/configPaths');
const { readJson } = require('../UTILS/jsonStore');
const { logError } = require('../UTILS/logger');

function buildPartnersMessage() {
  const dataDir = getDataDir();
  const filePath = path.join(dataDir, 'partnersMessageText.json');
  const localFallback = path.join(__dirname, '..', 'data', 'partnersMessageText.json');
  seedJsonIfMissing(filePath, localFallback, { header: '', items: [], footer: '' });
  const data = readJson(filePath, { header: '', items: [], footer: '' });
  const lines = [data.header, ...data.items, '', data.footer];
  return lines.join('\n');
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('partnermessage')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild)
    .setDescription('Command ADMIN - Send the partners message.')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel to send to (optional, defaults to current)')
        .setRequired(false)
    ),

  async execute(interaction) {

    const selectedChannel = interaction.options.getChannel('channel');
    const targetChannel = selectedChannel || interaction.channel;

    try {
      await targetChannel.send({ content: buildPartnersMessage() });
      await interaction.reply({ content: `:white_check_mark: Message sent to ${targetChannel}`, flags: MessageFlags.Ephemeral });
    } catch (error) {
      logError('Command partnermessage', error, interaction.client);
      console.error('[COMMANDS/partnermessage.js] Error while sending the partners message:', error);
      await interaction.reply({ content: ':x: An error occurred while processing this action.', flags: MessageFlags.Ephemeral });
    }
  },
};


