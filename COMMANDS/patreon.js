const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');
const { logError } = require('../UTILS/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('patreon')
    .setDescription('Command ADMIN - Send the BeamMP Patreon embed.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild)
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel to send the embed to (optional, defaults to current channel)')
        .setRequired(false)),
  async execute(interaction) {

    const embed = new EmbedBuilder()
      .setColor('#db740e')
      .setURL('https://www.patreon.com/c/BeamMP/home')
      .setTitle('<:patreon:1416808427170304102> BeamMP Patreon')
      .setThumbnail('https://cdn.discordapp.com/icons/601558901657305098/a_adec9ee43b84021a472cf8fbfcb3b221.gif?size=1024')
      .setImage('https://i.imgur.com/nHA6RZK.png')
 .setDescription('## 🚀 Get Early Access to BeamMP!\n\nJoin our community of **1,176+ paid members** and gain exclusive access!\n\n### <:coin:1416808631713661028> What You Get :\n- **Purple Tag** - Receive a purple tag in all our official servers\n- **Early Client Updates** - Access client updates before they are released to everyone\n- **Priority Joining** - Members have priority when joining a server\n- **Extra Vehicle** - Spawn a second vehicle, regardless of the official server\n- **Player Limit Bypass** - Bypass the player limit on official servers and join even if they are full\n- **Exclusive Posts** - Behind-the-scenes content and updates\n- **Community Support** - Help fund the continued development of BeamMP\n- **Priority Support** - Receive faster help with Patreon perks\n\n### <:dollars:1416808413484023899> Membership Options :\n- **Starting at $1/month** - Support the project at any level\n- **Multiple Tiers** - Choose the support level that suits you best\n- **Cancel Anytime** - No long-term commitment required\n\n### > Help us continue developing BeamMP! Your support directly contributes to new features, bug fixes, and server improvements ❤️')
      .addFields(
        { name: '\u200B', value: 'Ready to join the BeamMP development journey? Become a donator below! 🚗💨', inline: false }
      )

    const button = new ButtonBuilder()
      .setLabel('Become a Donator')
      .setStyle(ButtonStyle.Link)
      .setURL('https://www.patreon.com/c/BeamMP/home');

    const row = new ActionRowBuilder().addComponents(button);

    const selectedChannel = interaction.options.getChannel('channel');
    const targetChannel = selectedChannel || interaction.channel;

    try {
      await targetChannel.send({ embeds: [embed], components: [row] });
      await interaction.reply({ content: `:white_check_mark: Embed sent to ${targetChannel}`, flags: MessageFlags.Ephemeral });
    } catch (error) {
      logError('Command patreon', error, interaction.client);
      console.error('[COMMANDS/patreon.js] Error while sending the patreon embed:', error);
      await interaction.reply({ content: ':x: An error occurred while processing this action.', flags: MessageFlags.Ephemeral });
    }
  },
};
