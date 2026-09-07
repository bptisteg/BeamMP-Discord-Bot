const { SlashCommandBuilder, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { readTriggerConfig: readConfig, writeTriggerConfig: writeConfig } = require('../UTILS/keywordTriggerService');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('triggercooldown')
    .setDescription('Command ADMIN')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild)
    .addSubcommand(sub => sub
      .setName('set')
      .setDescription('Command ADMIN - Set global trigger cooldown in seconds.')
      .addIntegerOption(o => o.setName('seconds').setDescription('Seconds (0-3600)').setRequired(true))),

  async execute(interaction) {

    const sub = interaction.options.getSubcommand();
    const cfg = readConfig();

    if (sub === 'set') {
      const seconds = interaction.options.getInteger('seconds');
      if (seconds < 0 || seconds > 3600) {
        await interaction.reply({ content: ':x: Seconds must be between 0 and 3600.', flags: MessageFlags.Ephemeral });
        return;
      }
      cfg.cooldownSeconds = seconds;
      writeConfig(cfg);
      await interaction.reply({ content: `✅ Cooldown set to ${seconds} seconds.`, flags: MessageFlags.Ephemeral });
      return;
    }
  }
};


