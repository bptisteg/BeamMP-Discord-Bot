const { SlashCommandBuilder, MessageFlags, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { logError } = require('../UTILS/logger');
const { readTriggerConfig: readKeywordsConfig, writeTriggerConfig: writeKeywordsConfig } = require('../UTILS/keywordTriggerService');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('triggerpanel')
    .setDescription('Command ADMIN - Manage keyword triggers (toggle, edit keywords)')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild),

  async execute(interaction) {

    try {
      const buildSelectRow = () => {
        const kwCfg = readKeywordsConfig() || { triggers: [] };
        const triggerOptions = [];
        const newLabelMap = new Map();
        const unifiedUpdate = (kwCfg.triggers || []).find((t) => (t.name || '').toLowerCase() === 'update');
        const updateEnabled = unifiedUpdate ? (unifiedUpdate.enabled !== false) : false;
        triggerOptions.push({ label: 'Update', value: 'update', description: `Enabled: ${updateEnabled ? 'yes' : 'no'}` });
        newLabelMap.set('update', 'update');
        (kwCfg.triggers || []).forEach((t, idx) => {
          const nameLower = (t.name || '').toLowerCase();
          const firstKwLower = ((t.keywords && t.keywords[0]) || '').toLowerCase();
          if (nameLower === 'update' || firstKwLower === 'update') return;
          const label = t.name || (t.keywords && t.keywords[0]) || `Trigger #${idx}`;
          const enabled = (typeof t.enabled === 'boolean') ? t.enabled : true;
          const value = `kw:${idx}`;
          triggerOptions.push({ label: `${label}`, value, description: `Enabled: ${enabled ? 'yes' : 'no'}` });
          newLabelMap.set(value, label);
        });
        const select = new StringSelectMenuBuilder()
          .setCustomId('ut_select')
          .setPlaceholder('Choose a trigger to manage')
          .addOptions(triggerOptions.slice(0, 25));
        return { rowSelect: new ActionRowBuilder().addComponents(select), optionLabelMap: newLabelMap };
      };

      let { rowSelect, optionLabelMap } = buildSelectRow();

      const toggleBtn = new ButtonBuilder().setCustomId('ut_toggle').setLabel('Toggle enable').setStyle(ButtonStyle.Primary).setDisabled(false);
      const editKeywordsBtn = new ButtonBuilder().setCustomId('ut_keywords').setLabel('Edit keywords').setStyle(ButtonStyle.Secondary);
      const rowBtns = new ActionRowBuilder().addComponents(toggleBtn, editKeywordsBtn);

      toggleBtn.setDisabled(true);
      editKeywordsBtn.setDisabled(true);

      await interaction.reply({ content: '> Select a trigger then choose an action.', components: [rowSelect, rowBtns], flags: MessageFlags.Ephemeral });

      let selected = null;
      let selectedLabel = '';
      const msg = await interaction.fetchReply();

      const collector = msg.createMessageComponentCollector({ time: 5 * 60 * 1000, filter: i => i.user.id === interaction.user.id });

      collector.on('collect', async (i) => {
        try {
          if (i.customId === 'ut_select' && i.isStringSelectMenu()) {
            selected = i.values[0];
            selectedLabel = optionLabelMap.get(selected) || selected;
            const enabledToggle = ButtonBuilder.from(toggleBtn).setDisabled(false);
            const enabledEdit = ButtonBuilder.from(editKeywordsBtn).setDisabled(false);
            const rowBtnsEnabled = new ActionRowBuilder().addComponents(enabledToggle, enabledEdit);
            await i.update({ content: `> Managing: ${selectedLabel}`, components: [rowSelect, rowBtnsEnabled] });
            return;
          }
          if (i.customId === 'ut_toggle' && i.isButton()) {
            if (selected === 'update') {
              const cfg = readKeywordsConfig();
              let updIdx = (cfg.triggers || []).findIndex((t) => (t.name || '').toLowerCase() === 'update');
              if (updIdx === -1) {
                cfg.triggers = cfg.triggers || [];
                cfg.triggers.unshift({ name: 'Update', enabled: true, keywords: ['update'] });
                updIdx = 0;
              }
              cfg.triggers[updIdx].enabled = !(cfg.triggers[updIdx].enabled !== false);
              writeKeywordsConfig(cfg);
              ({ rowSelect, optionLabelMap } = buildSelectRow());
              await i.update({ content: `> Managing: update — Enabled: ${cfg.triggers[updIdx].enabled ? 'yes' : 'no'}`, components: [rowSelect, i.message.components[1]] });
            } else if (selected.startsWith('kw:')) {
              const idx = parseInt(selected.split(':')[1], 10);
              const cfg = readKeywordsConfig();
              const current = (typeof cfg.triggers[idx].enabled === 'boolean') ? cfg.triggers[idx].enabled : true;
              cfg.triggers[idx].enabled = !current;
              writeKeywordsConfig(cfg);
              ({ rowSelect, optionLabelMap } = buildSelectRow());
              await i.update({ content: `> Managing: ${selectedLabel} — Enabled: ${cfg.triggers[idx].enabled ? 'yes' : 'no'}`, components: [rowSelect, i.message.components[1]] });
            }
            return;
          }
          if (i.customId === 'ut_keywords' && i.isButton()) {
            const modal = new ModalBuilder().setCustomId('ut_keywords_modal').setTitle('Set keywords (comma separated)');
            const input = new TextInputBuilder().setCustomId('ut_kw_input').setLabel('Keywords').setStyle(TextInputStyle.Paragraph).setRequired(true);

            // Prefill with current keywords from json config
            try {
              const cfg = readKeywordsConfig();
              let currentKeywords = [];
              if (selected === 'update') {
                const upd = (cfg.triggers || []).find((t) => (t.name || '').toLowerCase() === 'update');
                currentKeywords = Array.isArray(upd?.keywords) ? upd.keywords : [];
              } else if (selected && selected.startsWith('kw:')) {
                const idx = parseInt(selected.split(':')[1], 10);
                const trg = (cfg.triggers || [])[idx];
                currentKeywords = Array.isArray(trg?.keywords) ? trg.keywords : [];
              }
              if (currentKeywords.length > 0) {
                input.setValue(currentKeywords.join(', '));
              }
            } catch (_) {}

            const row = new ActionRowBuilder().addComponents(input);
            modal.addComponents(row);
            await i.showModal(modal);
            try {
              const modalInt = await i.awaitModalSubmit({
                time: 5 * 60 * 1000,
                filter: modalInteraction => modalInteraction.customId === 'ut_keywords_modal' && modalInteraction.user.id === interaction.user.id
              });
              const raw = modalInt.fields.getTextInputValue('ut_kw_input');
              const list = raw.split(',').map(s => s.trim()).filter(Boolean);
              if (list.length === 0) {
                await modalInt.reply({ content: ':x: Provide at least one keyword.', flags: MessageFlags.Ephemeral });
                return;
              }
              const cfg = readKeywordsConfig();
              if (selected === 'update') {
                const updateIndex = (cfg.triggers || []).findIndex(t => (t.name || '').toLowerCase() === 'update');
                if (updateIndex === -1) {
                  cfg.triggers = cfg.triggers || [];
                  cfg.triggers.unshift({ name: 'Update', enabled: true, keywords: list });
                } else {
                  cfg.triggers[updateIndex].keywords = list;
                }
              } else if (selected?.startsWith('kw:')) {
                const idx = parseInt(selected.split(':')[1], 10);
                if (!cfg.triggers[idx]) throw new Error('Selected trigger no longer exists');
                cfg.triggers[idx].keywords = list;
              }
              writeKeywordsConfig(cfg);
              await modalInt.reply({ content: `✅ [${selectedLabel}] Keywords set: ${list.map(x => `\`${x}\``).join(', ')}`, flags: MessageFlags.Ephemeral });
            } catch (error) {
              if (error.name !== 'CollectorError') console.error('[updatetrigger modal] error:', error);
            }
            return;
          }
        } catch (e) {
          console.error('[updatetrigger UI] error:', e);
          try { await i.reply({ content: ':x: Error.', flags: MessageFlags.Ephemeral }); } catch {}
        }
      });

      collector.on('end', async () => {
        try {
          const disabledToggle = ButtonBuilder.from(toggleBtn).setDisabled(true);
          const disabledEdit = ButtonBuilder.from(editKeywordsBtn).setDisabled(true);
          const rowDisabled = new ActionRowBuilder().addComponents(disabledToggle, disabledEdit);
          await msg.edit({ components: [rowSelect, rowDisabled] }).catch(() => {});
        } catch {}
      });

    } catch (error) {
      logError('Command triggerpanel', error, interaction.client);
      if (interaction.deferred) {
        await interaction.editReply({ content: ':x: An error occurred whilst processing this action.', flags: MessageFlags.Ephemeral });
      } else {
        await interaction.reply({ content: ':x: An error occurred whilst processing this action.', flags: MessageFlags.Ephemeral });
      }
    }
  }
};


