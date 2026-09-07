const { SlashCommandBuilder, StringSelectMenuBuilder, ActionRowBuilder, MessageFlags, ButtonBuilder, ButtonStyle, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const path = require('node:path');
const { getDataDir, seedJsonIfMissing } = require('../UTILS/configPaths');
const { readJson } = require('../UTILS/jsonStore');

function readPartners() {
  const dataDir = getDataDir();
  const filePath = path.join(dataDir, 'partnersMessageText.json');
  const localFallback = path.join(__dirname, '..', 'data', 'partnersMessageText.json');
  seedJsonIfMissing(filePath, localFallback, { header: '', items: [], footer: '' });
  return readJson(filePath, { header: '', items: [], footer: '' });
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('partnermessageedit')
    .setDescription('Command ADMIN - Edit partners message')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild),

  async execute(interaction) {

    const data = readPartners();
    const options = [];

    options.push({ label: 'Header text', value: 'header' });
    data.items.forEach((line, idx) => {
      const label = line.length > 100 ? line.slice(0, 97) + '...' : line;
      options.push({ label: `Item ${idx + 1}: ${label}`, value: `item:${idx}` });
    });
    options.push({ label: 'Footer text', value: 'footer' });

    const menu = new StringSelectMenuBuilder()
      .setCustomId('partnermessageedit_select')
      .setPlaceholder('Select a part to edit')
      .addOptions(options);

    const removeOptions = data.items.map((line, idx) => ({
      label: `Remove Item ${idx + 1}`,
      value: `item:${idx}`
    }));

    const removeMenu = new StringSelectMenuBuilder()
      .setCustomId('partnermessageedit_remove_select')
      .setPlaceholder('Select an item to remove')
      .addOptions(removeOptions.length ? removeOptions : [{ label: 'No items available', value: 'none' }]);

    const addButton = new ButtonBuilder()
      .setCustomId('partnermessageedit_add_button')
      .setLabel('Add new Partner item')
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder().addComponents(menu);
    const rowRemove = new ActionRowBuilder().addComponents(removeMenu);
    const rowAdd = new ActionRowBuilder().addComponents(addButton);

    await interaction.reply({ content: 'Choose the part to edit, or remove/add an item:', components: [row, rowRemove, rowAdd], flags: MessageFlags.Ephemeral });
  }
};


