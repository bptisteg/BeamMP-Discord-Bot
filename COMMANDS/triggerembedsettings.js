const { SlashCommandBuilder, MessageFlags, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, EmbedBuilder, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');
const { getConfigDir } = require('../UTILS/configPaths');
const { readJson } = require('../UTILS/jsonStore');
const { logError } = require('../UTILS/logger');
const { writeTriggerConfig } = require('../UTILS/keywordTriggerService');

function readKeywordsConfig() {
  const configDir = getConfigDir();
  const filePath = path.join(configDir, 'keywordsTriggerConfig.json');
  // If file doesn't exist, create it with default structure from existing config
  if (!fs.existsSync(filePath)) {
    const defaultConfig = {
      "triggers": [
        {
          "name": "Update",
          "enabled": true,
          "keywords": [
            "Update",
            "update",
            "Updates",
            "updates"
          ],
          "embed": {
            "color": "#db740e",
            "url": "https://canary.discord.com/channels/601558901657305098/697596153943949352",
            "author": {
              "name": "BeamMP Updates",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            },
            "description": "## ⚠️ BeamMP is not yet compatible with BeamNG 0.38\n- Please keep an eye on <#697596153943949352> for update announcements.\n\n> We __promise__, we'll let you know as soon as the __release is ready.__\nThanks for your patience!\n-# Please Note: We are a volunteer team and are doing this all in our free time on top of our full-time jobs and/or studies. Historically, our compatibility updates have typically been pushed same-day, so please be patient with us as we work to get this ready for you.",
            "footer": {
              "text": "BeamMP Compatibility Update: BeamNG 0.38",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            }
          }
        },
        {
          "enabled": true,
          "keywords": [
            "Patreon",
            "donate",
            "patrons",
            "patreon",
            "DONATE",
            "PATRONS",
            "Patreon",
            "patreon.com",
            "support beammp"
          ],
          "embed": {
            "color": "#db740e",
            "author": {
              "name": "BeamMP Patreon",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            },
            "url": "https://www.patreon.com/c/beammp/membership",
            "description": "### Support BeamMP and __unlock perks__ :\n- Early client updates\n- Priority joining\n- Purple in‑game tag\n- Extra vehicle spawns\n- Player limit bypass\n\n<:warn:1416808481071038617> To have benefits linked automatically, **use the same email address** on Patreon and on your Forum/BeamMP account. If they differ, syncing will fail.\n- Visit this FAQ channel https://ptb.discord.com/channels/601558901657305098/1397544504784982156 for more information about the sync process.\n### > [**Become a donator here**](https://www.patreon.com/c/beammp/membership)",
            "footer": {
              "text": "Thank you for supporting BeamMP!",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            }
          }
        },
        {
          "enabled": true,
          "keywords": [
            "Merch",
            "merch",
            "MERCH",
            "merchandise",
            "Merchandise",
            "MERCHANDISE",
            "merch store",
            "Merch store",
            "MERCH STORE",
            "merchandise store",
            "Merchandise store",
            "MERCHANDISE STORE",
            "shop",
            "Shop",
            "SHOP",
            "store",
            "Store",
            "STORE",
            "beammp merch",
            "BeamMP merch",
            "BEAMMP MERCH",
            "beammp merchandise",
            "BeamMP merchandise",
            "BEAMMP MERCHANDISE"
          ],
          "embed": {
            "color": "#db740e",
            "author": {
              "name": "BeamMP Merch Store",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            },
            "url": "https://store.beammp.com/en-usd",
            "description": "### Our __Merch Store__ :\n- Apparel, accessories, mugs and more\n- Multiple currencies supported\n- Worldwide shipping\n... and a few more!\n### > [**Visit the store here**](https://store.beammp.com/en-usd)",
            "footer": {
              "text": "Thank you for supporting BeamMP!",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            }
          }
        },
        {
          "enabled": true,
          "keywords": [
            "EA tag",
            "ea tag",
            "EA TAG",
            "ea-tag",
            "EA-TAG",
            "ea_tag",
            "EA_TAG",
            "early access tag",
            "Early Access tag",
            "EARLY ACCESS TAG",
            "early-access tag",
            "Early-Access tag",
            "EARLY-ACCESS TAG",
            "early_access tag",
            "Early_Access tag",
            "EARLY_ACCESS TAG",
            "tag ea",
            "Tag EA",
            "TAG EA",
            "tag early access",
            "Tag Early Access",
            "TAG EARLY ACCESS"
          ],
          "embed": {
            "color": "#db740e",
            "author": {
              "name": "BeamMP EA Tag in-Game",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            },
            "description": "### How to get the Early Access (EA) __tag in-game__ :\nYou must either **be subscribed to our Patreon (from $1)** or **boost this BeamMP server**.\n\n<:warn:1416808481071038617> Please ensure your **Discord ↔ Patreon ↔ Forum/BeamMP** accounts are properly linked. The email address used on Patreon must be **the same** as on your Forum/BeamMP account so the sync works.\n- Visit this FAQ channel https://ptb.discord.com/channels/601558901657305098/1397544504784982156 for more information about the sync process.\n### > [**View our Patreon here**](https://www.patreon.com/c/beammp/membership)",
            "url": "https://www.patreon.com/c/beammp/membership",
            "footer": {
              "text": "Thank you for supporting BeamMP!",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            }
          }
        },
        {
          "enabled": true,
          "keywords": [
            "Tag purple",
            "tag purple",
            "TAG PURPLE",
            "purple tag",
            "Purple tag",
            "PURPLE TAG",
            "purple-tag",
            "Purple-tag",
            "PURPLE-TAG",
            "purple_tag",
            "Purple_tag",
            "PURPLE_TAG",
            "purple role",
            "Purple role",
            "PURPLE ROLE",
            "purple rank",
            "Purple rank",
            "PURPLE RANK",
            "purple member",
            "Purple member",
            "PURPLE MEMBER",
            "purple supporter",
            "Purple supporter",
            "PURPLE SUPPORTER"
          ],
          "embed": {
            "color": "#db740e",
            "author": {
              "name": "BeamMP EA Tag in-Game",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            },
            "description": "### How to get the Early Access (EA) tag __in-game__ :\nYou must either **be subscribed to our Patreon (from $1)** or **boost this BeamMP server**.\n\n<:warn:1416808481071038617> Please ensure your **Discord ↔ Patreon ↔ Forum/BeamMP** accounts are properly linked. The email address used on Patreon must be **the same** as on your Forum/BeamMP account so the sync works.\n- Visit this FAQ channel https://ptb.discord.com/channels/601558901657305098/1397544504784982156 for more information about the sync process.\n### > [**View our Patreon here**](https://www.patreon.com/c/beammp/membership)",
            "url": "https://www.patreon.com/c/beammp/membership",
            "footer": {
              "text": "Thank you for supporting BeamMP!",
              "iconURL": "https://i.imgur.com/o9kBvHM.png"
            }
          }
        }
      ],
      "cooldownSeconds": 55,
      "cooldownScope": "userInChannel",
      "caseInsensitive": false,
      "requireWholeWord": false,
      "allowedChannels": [],
      "blockedChannels": []
    };
    writeJsonAtomic(filePath, defaultConfig);
    return defaultConfig;
  }
  return readJson(filePath, { triggers: [] });
}

function writeKeywordsConfig(data) {
  writeTriggerConfig(data);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('triggerembedsettings')
    .setDescription('Command ADMIN - Edit trigger embed settings (title, color, description, etc.)')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild),

  async execute(interaction) {

    try {
      const config = readKeywordsConfig() || { triggers: [] };
      const triggers = config.triggers || [];

      // Build trigger selection dropdown
      const triggerOptions = triggers.map((trigger, index) => {
        let name = trigger.name;
        if (!name && trigger.keywords && trigger.keywords.length > 0) {
          name = trigger.keywords[0];
        }
        if (!name) {
          name = `Trigger #${index}`;
        }
        const enabled = trigger.enabled !== false ? 'Toggle: yes' : 'Toggle: no';
        return {
          label: `${name} (${enabled})`,
          value: `trigger_${index}`,
          description: `Edit ${name} embed`
        };
      });

      if (triggerOptions.length === 0) {
        await interaction.reply({ content: ':x: No triggers found in configuration.', flags: MessageFlags.Ephemeral });
        return;
      }

      const triggerSelect = new StringSelectMenuBuilder()
        .setCustomId('te_select_trigger')
        .setPlaceholder('Choose a trigger to edit')
        .addOptions(triggerOptions.slice(0, 25));

      const row = new ActionRowBuilder().addComponents(triggerSelect);

      await interaction.reply({
        content: '> Select a trigger to edit its embed configuration.',
        components: [row],
        flags: MessageFlags.Ephemeral
      });

      const msg = await interaction.fetchReply();
      const collector = msg.createMessageComponentCollector({ time: 5 * 60 * 1000, filter: i => i.user.id === interaction.user.id });

      collector.on('collect', async (i) => {
        try {
          if (i.customId === 'te_select_trigger' && i.isStringSelectMenu()) {
            const triggerIndex = parseInt(i.values[0].split('_')[1], 10);
            // Re-read latest config to reflect recent edits
            const latestConfig = readKeywordsConfig();
            const latestTriggers = latestConfig.triggers || [];
            const trigger = latestTriggers[triggerIndex];

            if (!trigger) {
              await i.reply({ content: ':x: Trigger not found.', flags: MessageFlags.Ephemeral });
              return;
            }

            // Build field selection dropdown
            const fieldOptions = [
              { label: 'Title', value: 'title', description: 'Edit embed title' },
              { label: 'Description', value: 'description', description: 'Edit embed description' },
              { label: 'Color', value: 'color', description: 'Edit embed color (hex code)' },
              { label: 'URL', value: 'url', description: 'Edit embed URL' },
              { label: 'Author Name', value: 'author_name', description: 'Edit author name' },
              { label: 'Author Icon', value: 'author_icon', description: 'Edit author icon URL' },
              { label: 'Footer Text', value: 'footer_text', description: 'Edit footer text' },
              { label: 'Footer Icon', value: 'footer_icon', description: 'Edit footer icon URL' },
              { label: 'Thumbnail', value: 'thumbnail', description: 'Edit thumbnail URL' }
            ];

            const fieldSelect = new StringSelectMenuBuilder()
              .setCustomId(`te_select_field_${triggerIndex}`)
              .setPlaceholder('Choose what to edit')
              .addOptions(fieldOptions);

            const fieldRow = new ActionRowBuilder().addComponents(fieldSelect);
            const backBtn = new ButtonBuilder()
              .setCustomId('te_back_to_triggers')
              .setLabel('← Back to triggers')
              .setStyle(ButtonStyle.Secondary);

            const backRow = new ActionRowBuilder().addComponents(backBtn);

             // Get proper trigger name
             let triggerName = trigger.name;
             if (!triggerName && trigger.keywords && trigger.keywords.length > 0) {
               triggerName = trigger.keywords[0];
             }
             if (!triggerName) {
               triggerName = `Trigger #${triggerIndex}`;
             }

             await i.update({
               content: `> Editing: **${triggerName}**\nSelect what you want to edit:`,
               components: [fieldRow, backRow]
             });
             await sleep(3000);
             await i.editReply({ flags: MessageFlags.Ephemeral });
             return;
          }

          if (i.customId.startsWith('te_select_field_') && i.isStringSelectMenu()) {
            const parts = i.customId.split('_');
            const triggerIndex = parseInt(parts[3], 10);
            const fieldType = i.values[0];
            // Re-read latest config to fetch fresh values for the modal
            const latestConfig = readKeywordsConfig();
            const latestTriggers = latestConfig.triggers || [];
            const trigger = latestTriggers[triggerIndex];

            if (!trigger) {
              await i.reply({ content: ':x: Trigger not found.', flags: MessageFlags.Ephemeral });
              return;
            }

            // Get current value
            let currentValue = '';
            let fieldLabel = '';
            let fieldStyle = TextInputStyle.Short;

            switch (fieldType) {
              case 'title':
                currentValue = trigger.embed?.title || '';
                fieldLabel = 'Embed Title';
                break;
              case 'description':
                currentValue = trigger.embed?.description || '';
                fieldLabel = 'Embed Description';
                fieldStyle = TextInputStyle.Paragraph;
                break;
              case 'color':
                currentValue = trigger.embed?.color || '#db740e';
                fieldLabel = 'Embed Color (hex code)';
                break;
              case 'url':
                currentValue = trigger.embed?.url || '';
                fieldLabel = 'Embed URL';
                break;
              case 'author_name':
                currentValue = trigger.embed?.author?.name || '';
                fieldLabel = 'Author Name';
                break;
              case 'author_icon':
                currentValue = trigger.embed?.author?.iconURL || '';
                fieldLabel = 'Author Icon URL';
                break;
              case 'footer_text':
                currentValue = typeof trigger.embed?.footer === 'string' ? trigger.embed.footer : trigger.embed?.footer?.text || '';
                fieldLabel = 'Footer Text';
                break;
              case 'footer_icon':
                currentValue = trigger.embed?.footer?.iconURL || '';
                fieldLabel = 'Footer Icon URL';
                break;
              case 'thumbnail':
                currentValue = trigger.embed?.thumbnail || '';
                fieldLabel = 'Thumbnail URL';
                break;
            }

            // Create modal
            const modal = new ModalBuilder()
              .setCustomId(`te_modal_${triggerIndex}_${fieldType}`)
              .setTitle(`Edit ${fieldLabel}`);

            const input = new TextInputBuilder()
              .setCustomId('te_input')
              .setLabel(fieldLabel)
              .setStyle(fieldStyle)
              .setValue(currentValue)
              .setRequired(false);

            const inputRow = new ActionRowBuilder().addComponents(input);
            modal.addComponents(inputRow);

             await i.showModal(modal);
             const modalInt = await i.awaitModalSubmit({
               time: 5 * 60 * 1000,
               filter: submitted => submitted.customId === `te_modal_${triggerIndex}_${fieldType}` && submitted.user.id === interaction.user.id
             });
             await handleModalSubmit(modalInt);
             return;
          }

           if (i.customId === 'te_back_to_triggers' && i.isButton()) {
            // Rebuild trigger selection from latest config
            const latestConfig = readKeywordsConfig();
            const latestTriggers = latestConfig.triggers || [];
            const triggerOptions = latestTriggers.map((trigger, index) => {
               let name = trigger.name;
               if (!name && trigger.keywords && trigger.keywords.length > 0) {
                 name = trigger.keywords[0];
               }
               if (!name) {
                 name = `Trigger #${index}`;
               }
               const enabled = trigger.enabled !== false ? 'Toggle: yes' : 'Toggle: no';
               return {
                 label: `${name} (${enabled})`,
                 value: `trigger_${index}`,
                 description: `Edit ${name} embed`
               };
             });

            const triggerSelect = new StringSelectMenuBuilder()
              .setCustomId('te_select_trigger')
              .setPlaceholder('Choose a trigger to edit')
              .addOptions(triggerOptions.slice(0, 25));

            const row = new ActionRowBuilder().addComponents(triggerSelect);

             await i.update({
               content: '> Select a trigger to edit its embed configuration.',
               components: [row]
             });
             await sleep(3000);
             await i.editReply({ flags: MessageFlags.Ephemeral });
             return;
          }
        } catch (e) {
          console.error('[triggerembed UI] error:', e);
          try { await i.reply({ content: ':x: Error.', flags: MessageFlags.Ephemeral }); } catch {}
        }
      });

      const handleModalSubmit = async (modalInt) => {
        if (!modalInt.isModalSubmit()) return;
        if (!modalInt.customId.startsWith('te_modal_')) return;
        if (modalInt.user.id !== interaction.user.id) return;

        try {
          const parts = modalInt.customId.split('_');
          const triggerIndex = parseInt(parts[2], 10);
          const fieldType = parts[3];
          const newValue = modalInt.fields.getTextInputValue('te_input');

          const config = readKeywordsConfig();
          const trigger = config.triggers[triggerIndex];

          if (!trigger) {
            await modalInt.reply({ content: ':x: Trigger not found.', flags: MessageFlags.Ephemeral });
            return;
          }

          // Ensure embed object exists
          if (!trigger.embed) {
            trigger.embed = {};
          }

          // Update the field
          switch (fieldType) {
            case 'title':
              trigger.embed.title = newValue || undefined;
              break;
            case 'description':
              trigger.embed.description = newValue || undefined;
              break;
            case 'color':
              trigger.embed.color = newValue || '#db740e';
              break;
            case 'url':
              trigger.embed.url = newValue || undefined;
              break;
            case 'author_name':
              if (!trigger.embed.author) trigger.embed.author = {};
              trigger.embed.author.name = newValue || undefined;
              break;
            case 'author_icon':
              if (!trigger.embed.author) trigger.embed.author = {};
              trigger.embed.author.iconURL = newValue || undefined;
              break;
            case 'footer_text':
              if (typeof trigger.embed.footer === 'string') {
                trigger.embed.footer = newValue ? { text: newValue } : undefined;
              } else {
                if (!trigger.embed.footer) trigger.embed.footer = {};
                trigger.embed.footer.text = newValue || undefined;
              }
              break;
            case 'footer_icon':
              if (typeof trigger.embed.footer === 'string') {
                trigger.embed.footer = { text: trigger.embed.footer, iconURL: newValue };
              } else {
                if (!trigger.embed.footer) trigger.embed.footer = {};
                trigger.embed.footer.iconURL = newValue || undefined;
              }
              break;
            case 'thumbnail':
              trigger.embed.thumbnail = newValue || undefined;
              break;
          }

           // Save configuration
           writeKeywordsConfig(config);

           // Get proper trigger name for confirmation message
           let triggerName = trigger.name;
           if (!triggerName && trigger.keywords && trigger.keywords.length > 0) {
             triggerName = trigger.keywords[0];
           }
           if (!triggerName) {
             triggerName = `Trigger #${triggerIndex}`;
           }

           await modalInt.reply({
             content: `✅ Updated **${fieldType}** for **${triggerName}**`,
             flags: MessageFlags.Ephemeral
           });
        } catch (e) {
          console.error('[triggerembed modal] error:', e);
          try { await modalInt.reply({ content: ':x: Error saving changes.', flags: MessageFlags.Ephemeral }); } catch {}
        }
      };

      collector.on('end', async () => {
        try {
          await msg.edit({ components: [] }).catch(() => {});
        } catch {}
      });

    } catch (error) {
      logError('Command triggerembedsettings', error, interaction.client);
      if (interaction.deferred) {
        await interaction.editReply({ content: ':x: An error occurred whilst processing this action.', flags: MessageFlags.Ephemeral });
      } else {
        await interaction.reply({ content: ':x: An error occurred whilst processing this action.', flags: MessageFlags.Ephemeral });
      }
    }
  }
};
