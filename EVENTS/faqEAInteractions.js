const { ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, EmbedBuilder, MessageFlags } = require('discord.js');
const path = require('node:path');
const { getDataDir, seedJsonIfMissing } = require('../UTILS/configPaths');
const { readJson, writeJsonAtomic } = require('../UTILS/jsonStore');

const DEFAULT_FAQ_DATA = {
  title: "<:coin:1416808631713661028> Early Access FAQ's",
  description: "**- EA Members : THANK YOU! ❤️**\n<:heart:1416808496342630410> BeamMP relies on the support of its EA Members. It is because of your support that we are able to keep BeamMP running and every contribution (no matter how much) makes a difference.\n### <:information:1416808531142775007> Here are some common questions that we see regarding your EA benefits:",
  thumbnail: 'https://cdn.discordapp.com/icons/601558901657305098/a_adec9ee43b84021a472cf8fbfcb3b221.gif?size=1024',
  image: 'https://i.imgur.com/JtqnuAI.png',
  items: [
    {
      question: "I subscribed to the Patreon but I don't have the benefits yet?",
      answer: "The backend syncs every 12 hours so your account should be part of the next sync. Please make sure your email address for your BeamMP account and your Patreon account are the same, otherwise it will not sync."
    },
    {
      question: "!link isn't working so I'm not able to link my account.",
      answer: "This doesn't do anything, and this isn't how you would link your account. Head to the BeamMP forum, under your account click preferences, and there you can connect your discord account. Keep in mind that it doesn't sync your status instantly and can take a few hours."
    },
    {
      question: "How do I get the EA tag when I have boosted the server?",
      answer: "Head to the [BeamMP forum](https://forum.beammp.com/), go to your Account Preferences, and make sure your Discord account is connected to your profile."
    },
    {
      question: "I've subscribed for more server keys. How do I get them?",
      answer: "Server keys rely on your Discord account being connected with your Patreon account. As long as you have the Early Access Granted role here in the Discord, you should be able to create your keys at https://keymaster.beammp.com/."
    },
    {
      question: "I've subscribed to the Patreon but don't see my roles?",
      answer: "In your Patreon account settings, head over to Connections and be sure to link your Discord account. You may need to click \"Join Server,\" even though you're already here."
    },
    {
      question: "<:sup:1416807547834466467> Still Need Help",
      answer: "Open an Account Support ticket at https://ptb.discord.com/channels/601558901657305098/1259232750200688650 channel\n\n-# *More FAQ's to come..*"
    }
  ] // { question, answer }
};
const faqSelections = new Map();

function setFaqSelection(userId, value) {
  faqSelections.set(userId, value);
  const cleanup = setTimeout(() => {
    if (faqSelections.get(userId) === value) faqSelections.delete(userId);
  }, 10 * 60 * 1000);
  cleanup.unref?.();
}

function getFaqFilePath() {
  const dataDir = getDataDir();
  return path.join(dataDir, 'faqeaMessageText.json');
}

function readFaq() {
  const filePath = getFaqFilePath();
  const localFallback = path.join(__dirname, '..', 'data', 'faqeaMessageText.json');
  seedJsonIfMissing(filePath, localFallback, DEFAULT_FAQ_DATA);
  const parsed = readJson(filePath, null);
  if (parsed === null) {
    writeFaq(DEFAULT_FAQ_DATA);
    return DEFAULT_FAQ_DATA;
  }
  try {
    if (Array.isArray(parsed)) {
      const migrated = { ...DEFAULT_FAQ_DATA, items: parsed.map(f => ({ question: (f.name || '').replace(/^Q\.?\s*/i, '').trim(), answer: (f.value || '').replace(/^>?\s*A\.?\s*/i, '').trim() })) };
      writeFaq(migrated);
      return migrated;
    }
    const items = Array.isArray(parsed.items) ? parsed.items : [];
    return { ...DEFAULT_FAQ_DATA, ...parsed, items };
  } catch (error) {
    writeFaq(DEFAULT_FAQ_DATA);
    return DEFAULT_FAQ_DATA;
  }
}

function writeFaq(data) {
  const filePath = getFaqFilePath();
  writeJsonAtomic(filePath, data);
}

function buildFaqEmbed(data) {
  const embed = new EmbedBuilder()
    .setColor('#db740e')
    .setTitle(data.title || DEFAULT_FAQ_DATA.title);
  if (data.thumbnail) embed.setThumbnail(data.thumbnail);
  if (data.image) embed.setImage(data.image);
  if (data.description) embed.setDescription(data.description);
  (data.items || []).forEach(item => {
    if (!item || (!item.question && !item.answer)) return;
    const name = item.question && item.question.startsWith('Q.') ? item.question : `Q. ${item.question || ''}`;
    const value = item.answer && item.answer.startsWith('> A.') ? item.answer : `> A. ${item.answer || ''}`;
    embed.addFields({ name, value });
  });
  return embed;
}

function buildFaqSelectRow(data, selectedIndex) {
  const items = Array.isArray(data.items) ? data.items : [];
  const lastIndex = items.length > 0 ? items.length - 1 : -1;
  const options = [];
  items.forEach((item, idx) => {
    if (idx === lastIndex) return;
    const q = (item.question || '').trim();
    const label = q.length > 90 ? q.slice(0, 87) + '...' : q || `Question ${idx + 1}`;
    const opt = new StringSelectMenuOptionBuilder().setLabel(`#${idx + 1} ${label}`).setValue(String(idx));
    if (Number.isInteger(selectedIndex) && selectedIndex === idx) opt.setDefault(true);
    options.push(opt);
  });

  const menu = new StringSelectMenuBuilder()
    .setCustomId('faqea_select')
    .setPlaceholder(options.length ? 'Select a question to edit/remove' : 'No questions yet');

  if (options.length === 0) {
    menu.addOptions(new StringSelectMenuOptionBuilder().setLabel('— none —').setValue('none'));
    menu.setDisabled(true);
    menu.setMinValues(1).setMaxValues(1);
  } else {
    menu.setMinValues(1).setMaxValues(1).addOptions(options);
  }
  return new ActionRowBuilder().addComponents(menu);
}

function buildFaqButtonsRow(selectedActive) {
  const editTitle = new ButtonBuilder().setCustomId('faqea_edit_title').setStyle(ButtonStyle.Secondary).setLabel('Edit Title');
  const add = new ButtonBuilder().setCustomId('faqea_add').setStyle(ButtonStyle.Primary).setLabel('Add Q/A');
  const edit = new ButtonBuilder().setCustomId('faqea_edit').setStyle(ButtonStyle.Secondary).setLabel('Edit Selected').setDisabled(!selectedActive);
  const remove = new ButtonBuilder().setCustomId('faqea_remove').setStyle(ButtonStyle.Danger).setLabel('Remove Selected').setDisabled(!selectedActive);
  return new ActionRowBuilder().addComponents(editTitle, add, edit, remove);
}

function buildFaqExtraButtonsRow() {
  const send = new ButtonBuilder().setCustomId('faqea_send_here').setStyle(ButtonStyle.Success).setLabel('Send Embed Here');
  const refresh = new ButtonBuilder().setCustomId('faqea_refresh').setStyle(ButtonStyle.Secondary).setLabel('Refresh');
  return new ActionRowBuilder().addComponents(send, refresh);
}

function buildFaqPanel(interaction) {
  const data = readFaq();
  const items = Array.isArray(data.items) ? data.items : [];
  const editableCount = items.length > 0 ? Math.max(0, items.length - 1) : 0;
  const content = `> Manage the EA FAQ. Questions: ${editableCount}`;
  let selectedActive = false;
  if (interaction && interaction.user) {
    const idx = faqSelections.get(interaction.user.id) ?? null;
    const lastIndex = items.length > 0 ? items.length - 1 : -1;
    selectedActive = Number.isInteger(idx) && idx >= 0 && idx < items.length && idx !== lastIndex;
    return { content, components: [buildFaqSelectRow(data, idx), buildFaqButtonsRow(selectedActive), buildFaqExtraButtonsRow()] };
  }
  return { content, components: [buildFaqSelectRow(data, null), buildFaqButtonsRow(selectedActive), buildFaqExtraButtonsRow()] };
}

async function handleFaqEAInteractions(interaction) {
  if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return false;

  const relevant = interaction.customId && (
    interaction.customId.startsWith('faqea_') || interaction.customId === 'faqea_select'
  );
  if (!relevant) return false;


  const userId = interaction.user.id;
  if (!faqSelections.has(userId)) faqSelections.set(userId, null);

  if (interaction.isStringSelectMenu() && interaction.customId === 'faqea_select') {
    const selected = interaction.values && interaction.values[0];
    setFaqSelection(userId, selected === 'none' ? null : parseInt(selected, 10));
    const panel = buildFaqPanel(interaction);
    await interaction.update(panel);
    return true;
  }

  if (interaction.isButton()) {
    if (interaction.customId === 'faqea_send_here') {
      const data = readFaq();
      const embed = buildFaqEmbed(data);
      await interaction.channel.send({ embeds: [embed] });
      try { await interaction.reply({ content: '✅ Sent FAQ embed to this channel.', flags: MessageFlags.Ephemeral }); } catch (_) {}
      return true;
    }
    if (interaction.customId === 'faqea_refresh') {
      const panel = buildFaqPanel(interaction);
      await interaction.update(panel);
      return true;
    }
    if (interaction.customId === 'faqea_edit_title') {
      const data = readFaq();
      const modal = new ModalBuilder().setCustomId('faqea_title_modal').setTitle('Edit FAQ Title');
      const input = new TextInputBuilder().setCustomId('faqea_title_input').setLabel('Title').setStyle(TextInputStyle.Short).setRequired(true).setValue(data.title || '');
      const row = new ActionRowBuilder().addComponents(input);
      modal.addComponents(row);
      await interaction.showModal(modal);
      return true;
    }
    if (interaction.customId === 'faqea_add') {
      const modal = new ModalBuilder().setCustomId('faqea_add_modal').setTitle('Add FAQ Question');
      const q = new TextInputBuilder().setCustomId('faqea_q').setLabel('Question (without Q.)').setStyle(TextInputStyle.Short).setRequired(true);
      const a = new TextInputBuilder().setCustomId('faqea_a').setLabel('Answer (without A.)').setStyle(TextInputStyle.Paragraph).setRequired(true);
      modal.addComponents(new ActionRowBuilder().addComponents(q), new ActionRowBuilder().addComponents(a));
      await interaction.showModal(modal);
      return true;
    }
    if (interaction.customId === 'faqea_edit') {
      const idx = faqSelections.get(userId);
      const data = readFaq();
      const items = Array.isArray(data.items) ? data.items : [];
      const lastIndex = items.length > 0 ? items.length - 1 : -1;
      if (idx === null || items[idx] === undefined || idx === lastIndex) {
        await interaction.reply({ content: ':x: Select a question to edit using the dropdown.', flags: MessageFlags.Ephemeral });
        return true;
      }
      const item = items[idx];
      const modal = new ModalBuilder().setCustomId(`faqea_edit_modal:${idx}`).setTitle(`Edit Question #${idx + 1}`);
      const q = new TextInputBuilder().setCustomId('faqea_q').setLabel('Question (without Q.)').setStyle(TextInputStyle.Short).setRequired(true).setValue(item.question || '');
      const a = new TextInputBuilder().setCustomId('faqea_a').setLabel('Answer (without A.)').setStyle(TextInputStyle.Paragraph).setRequired(true).setValue(item.answer || '');
      modal.addComponents(new ActionRowBuilder().addComponents(q), new ActionRowBuilder().addComponents(a));
      await interaction.showModal(modal);
      return true;
    }
    if (interaction.customId === 'faqea_remove') {
      const idx = faqSelections.get(userId);
      const data = readFaq();
      const items = Array.isArray(data.items) ? data.items : [];
      const lastIndex = items.length > 0 ? items.length - 1 : -1;
      if (idx === null || items[idx] === undefined || idx === lastIndex) {
        await interaction.reply({ content: ':x: Select a question to remove using the dropdown.', flags: MessageFlags.Ephemeral });
        return true;
      }
      items.splice(idx, 1);
      data.items = items;
      writeFaq(data);
      const panel = buildFaqPanel(interaction);
      try { await interaction.update(panel); } catch (_) { await interaction.reply({ content: '✅ Removed. Refresh the panel if needed.', flags: MessageFlags.Ephemeral }); }
      setFaqSelection(userId, null);
      return true;
    }
  }

  if (interaction.isModalSubmit()) {
    if (interaction.customId === 'faqea_title_modal') {
      const title = interaction.fields.getTextInputValue('faqea_title_input') || '';
      const data = readFaq();
      data.title = title.trim();
      writeFaq(data);
      const panel = buildFaqPanel(interaction);
      try { await interaction.reply({ content: '✅ Title updated.', flags: MessageFlags.Ephemeral }); } catch (_) {}
      try { await interaction.message.edit(panel); } catch (_) {}
      return true;
    }
    if (interaction.customId === 'faqea_add_modal') {
      const q = (interaction.fields.getTextInputValue('faqea_q') || '').trim();
      const a = (interaction.fields.getTextInputValue('faqea_a') || '').trim();
      if (!q || !a) {
        await interaction.reply({ content: ':x: Both question and answer are required.', flags: MessageFlags.Ephemeral });
        return true;
      }
      const data = readFaq();
      const items = Array.isArray(data.items) ? data.items : [];
      if (items.length > 0) {
        const insertIndex = Math.max(0, items.length - 1);
        items.splice(insertIndex, 0, { question: q, answer: a });
      } else {
        items.push({ question: q, answer: a });
      }
      data.items = items;
      writeFaq(data);
      const panel = buildFaqPanel(interaction);
      try { await interaction.reply({ content: '✅ Question added.', flags: MessageFlags.Ephemeral }); } catch (_) {}
      try { await interaction.message.edit(panel); } catch (_) {}
      return true;
    }
    if (interaction.customId.startsWith('faqea_edit_modal:')) {
      const idx = parseInt(interaction.customId.split(':')[1], 10);
      const q = (interaction.fields.getTextInputValue('faqea_q') || '').trim();
      const a = (interaction.fields.getTextInputValue('faqea_a') || '').trim();
      const data = readFaq();
      const items = Array.isArray(data.items) ? data.items : [];
      const lastIndex = items.length > 0 ? items.length - 1 : -1;
      if (Number.isNaN(idx) || items[idx] === undefined || idx === lastIndex) {
        await interaction.reply({ content: ':x: Invalid selection.', flags: MessageFlags.Ephemeral });
        return true;
      }
      items[idx] = { question: q, answer: a };
      data.items = items;
      writeFaq(data);
      const panel = buildFaqPanel(interaction);
      try { await interaction.reply({ content: `✅ Question #${idx + 1} updated.`, flags: MessageFlags.Ephemeral }); } catch (_) {}
      try { await interaction.message.edit(panel); } catch (_) {}
      return true;
    }
  }

  return false;
}

module.exports = { handleFaqEAInteractions, buildFaqPanel, buildFaqEmbed, readFaq, writeFaq };


