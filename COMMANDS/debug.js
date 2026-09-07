const { SlashCommandBuilder, EmbedBuilder, MessageFlags, PermissionFlagsBits, InteractionContextType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('debug')
    .setDescription('Command ADMIN - Debug bot permissions in this channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild),
  async execute(interaction) {

    try {


      const guild = interaction.guild;
      const channel = interaction.channel;
      const bot = interaction.client.user;
      const botMember = guild.members.cache.get(bot.id);

      const requiredPermissions = [
        'ViewChannel',
        'SendMessages',
        'EmbedLinks',
      ];

      const botPermissions = [];
      const channelPermissions = [];

      for (const permission of requiredPermissions) {
        const hasBotPerm = botMember.permissions.has(permission);
        const hasChannelPerm = channel.permissionsFor(botMember).has(permission);

        botPermissions.push({
          name: permission,
          has: hasBotPerm
        });

        channelPermissions.push({
          name: permission,
          has: hasChannelPerm
        });
      }

      const debugEmbed = new EmbedBuilder()
        .setColor('#db740e')

      let botPermsText = '';
      let channelPermsText = '';

      botPermissions.forEach(perm => {
        const status = perm.has ? '✅' : '❌';
        botPermsText += `${status} ${perm.name}\n`;
      });

      channelPermissions.forEach(perm => {
        const status = perm.has ? '✅' : '❌';
        channelPermsText += `${status} ${perm.name}\n`;
      });

      botPermsText = botPermsText.trim();
      channelPermsText = channelPermsText.trim();

      debugEmbed.addFields(
        {
          name: 'Bot Permissions',
          value: botPermsText || 'No permissions checked',
          inline: true
        },
        {
          name: 'Channel Permissions',
          value: channelPermsText || 'No permissions checked',
          inline: true
        }
      );

      // If the bot has Administrator permission, add a special field
      const hasAdministrator = botMember.permissions.has('Administrator');
      if (hasAdministrator) {
        debugEmbed.addFields({ name: 'Administrator', value: '✅', inline: true });
      }

      debugEmbed.addFields(
        {
          name: 'Server Information',
          value: `**Channel name:**\n\`${channel.name}\`\n**Channel ID:**\n\`${channel.id}\`\n**Server name:**\n\`${guild.name}\`\n**Server ID:**\n\`${guild.id}\``,
          inline: true
        }
      );

      if (!channel.permissionsFor(botMember).has('SendMessages')) {
        console.error(`[DEBUG] Bot does not have permission to send messages in this channel: https://discord.com/channels/${guild.id}/${channel.id}`);
        return;
      }

             try {
         await interaction.reply({
           embeds: [debugEmbed],
           flags: MessageFlags.Ephemeral
         });
      } catch (replyError) {
        console.error('[DEBUG] Failed to send reply:', replyError);

        try {
          await interaction.followUp({
            content: 'Debug completed but could not display results in this channel. Give the link to 3v',
            flags: MessageFlags.Ephemeral
          });
        } catch (followUpError) {
          console.error('[DEBUG] Failed to send followUp:', followUpError);
        }
      }

    } catch (error) {
      console.error('[COMMANDS/debug.js] Error:', error);
      const channelId = "686740035998974004";
      const errorMessage = `[COMMANDS DEBUG] an error occurred <@225349654974431232> - ${new Date().toLocaleString()} : ${error.message}`;

      try {
        interaction.client.channels.cache.get(channelId)?.send(errorMessage);
      } catch (logError) {
        console.error('[DEBUG] Error sending log:', logError);
      }

             await interaction.reply({
         content: '<:no:1406296479793938572> An error occurred during debug.',
         flags: MessageFlags.Ephemeral
       });
    }
  },
};
