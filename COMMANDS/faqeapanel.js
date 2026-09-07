const { SlashCommandBuilder, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { buildFaqPanel } = require('../EVENTS/faqEAInteractions');
const { logError } = require('../UTILS/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('faqeapanel')
    .setDescription('Command ADMIN - Open the EA FAQ panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild),

  async execute(interaction) {
    try {
      const panel = buildFaqPanel();
      await interaction.reply({ content: panel.content, components: panel.components, flags: MessageFlags.Ephemeral });
    } catch (error) {
      console.error('[COMMANDS/faqeapanel.js] Error:', error);
      logError('Command faqeapanel', error, interaction.client);
      await interaction.reply({
        content: '<:no:1406296479793938572> An error occurred while opening the panel.',
        flags: MessageFlags.Ephemeral
      });
    }
  },
};