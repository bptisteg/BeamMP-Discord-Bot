const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, MessageFlags } = require('discord.js');
const path = require('node:path');
const { getDataDir, seedJsonIfMissing } = require('../UTILS/configPaths');
const { readJson, writeJsonAtomic } = require('../UTILS/jsonStore');

// Fonction to reset the menu dropdown after X seconds
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function readPartners() {
  const dataDir = getDataDir();
  const filePath = path.join(dataDir, 'partnersMessageText.json');
  const localFallback = path.join(__dirname, '..', 'data', 'partnersMessageText.json');
  seedJsonIfMissing(filePath, localFallback, { header: '', items: [], footer: '' });
  return readJson(filePath, { header: '', items: [], footer: '' });
}

function writePartners(data) {
  const dataDir = getDataDir();
  const filePath = path.join(dataDir, 'partnersMessageText.json');
  writeJsonAtomic(filePath, data);
}

async function handlePartnerMessageEditInteractions(interaction) {
  if (interaction.isStringSelectMenu() && interaction.customId === 'partnermessageedit_select') {

    const selected = interaction.values[0];
    const data = readPartners();

    let currentValue = '';
    if (selected === 'header') currentValue = data.header;
    else if (selected === 'footer') currentValue = data.footer;
    else if (selected.startsWith('item:')) {
      const idx = parseInt(selected.split(':')[1], 10);
      currentValue = data.items[idx] || '';
    }

    const modal = new ModalBuilder()
      .setCustomId(`partnermessageedit_modal:${selected}`)
      .setTitle('Edit Partners Content');

    const input = new TextInputBuilder()
      .setCustomId('new_value')
      .setLabel('New text')
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true)
      .setValue(currentValue);

    const row = new ActionRowBuilder().addComponents(input);
    modal.addComponents(row);

    await interaction.showModal(modal);
    await sleep(2000);
    await interaction.editReply({ flags: MessageFlags.Ephemeral });
    return true;
  }

  if (interaction.isStringSelectMenu() && interaction.customId === 'partnermessageedit_remove_select') {

    const selected = interaction.values[0];
    if (selected === 'none') {
      await interaction.reply({ content: 'No items to remove.', flags: MessageFlags.Ephemeral });
      return true;
    }

    const idx = parseInt(selected.split(':')[1], 10);
    const data = readPartners();
    if (!Number.isNaN(idx) && data.items[idx] !== undefined) {
      data.items.splice(idx, 1);
      writePartners(data);


      await interaction.update({
        content: 'Choose the part to edit, or remove/add an item:',
        components: interaction.message.components
      });
      await interaction.followUp({ content: `✅ Item ${idx + 1} removed. Use /partner to send the updated content.`, flags: MessageFlags.Ephemeral });
    } else {
      await interaction.reply({ content: ':x: Invalid selection.', flags: MessageFlags.Ephemeral });
    }
    return true;
  }

  if (interaction.isButton() && interaction.customId === 'partnermessageedit_add_button') {

    const modal = new ModalBuilder()
      .setCustomId('partnermessageedit_add_modal')
      .setTitle('Add Partners Item');

    const input = new TextInputBuilder()
      .setCustomId('new_item')
      .setLabel('New item text')
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true);

    const row = new ActionRowBuilder().addComponents(input);
    modal.addComponents(row);

    await interaction.showModal(modal);
    await sleep(2000);
    await interaction.editReply({ flags: MessageFlags.Ephemeral });
    return true;
  }

  if (interaction.isModalSubmit() && interaction.customId === 'partnermessageedit_add_modal') {

    const newItem = interaction.fields.getTextInputValue('new_item');
    const data = readPartners();
    data.items.push(newItem);
    writePartners(data);
    await interaction.reply({ content: '✅ Item added. Use /partner to send it.', flags: MessageFlags.Ephemeral });
    return true;
  }

  if (interaction.isModalSubmit() && interaction.customId.startsWith('partnermessageedit_modal:')) {

    const key = interaction.customId.split(':')[1];
    const newValue = interaction.fields.getTextInputValue('new_value');
    const data = readPartners();

    if (key === 'header') data.header = newValue;
    else if (key === 'footer') data.footer = newValue;
    else if (key.startsWith('item:')) {
      const idx = parseInt(key.split(':')[1], 10);
      if (!Number.isNaN(idx) && data.items[idx] !== undefined) data.items[idx] = newValue;
    }

    writePartners(data);
    await interaction.reply({ content: '✅ Saved. Use /partner to send the updated content.', flags: MessageFlags.Ephemeral });
    return true;
  }

  return false;
}

module.exports = { handlePartnerMessageEditInteractions };


