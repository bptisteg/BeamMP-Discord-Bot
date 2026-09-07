const {SlashCommandBuilder,ContainerBuilder,TextDisplayBuilder,SeparatorBuilder,MessageFlags,Colors,PermissionFlagsBits,InteractionContextType} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("alive")
    .setDescription("Command ADMIN - Bot Latency.")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild),

  async execute(interaction) {
    const sent = await interaction.deferReply({ fetchReply: true });

    const apiLatency = sent.createdTimestamp - interaction.createdTimestamp;
    const wsPing = interaction.client.ws.ping;

    const initialContainer = new ContainerBuilder()
      .setAccentColor(Colors.Yellow)
      .addTextDisplayComponents( 
        new TextDisplayBuilder().setContent("### 🌐 Calculating latency..."),
      )
      .addSeparatorComponents(new SeparatorBuilder().setDivider(true))

    
    await interaction.editReply({
      components: [initialContainer],
      flags: [MessageFlags.IsComponentsV2],
    });

    
    const botLatency = Date.now() - sent.createdTimestamp;

    
    const getLatencyColor = (latency) => {
      if (latency < 200) return Colors.Green;
      if (latency < 400) return Colors.Yellow;
      return Colors.Red;
    };
    const finalColor = getLatencyColor(apiLatency + wsPing + botLatency);

    
    const finalContainer = new ContainerBuilder()
      .setAccentColor(finalColor)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent("### ✅ Bot is running !"), 
      )
      .addSeparatorComponents(new SeparatorBuilder().setDivider(true)) 

      
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(`**API Latency:** \`${apiLatency}ms\``)
      )

      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(`**WebSocket Ping:** \`${wsPing}ms\``)
      )
      
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(`**Bot Latency:** \`${botLatency}ms\``)
      )
      .addSeparatorComponents(new SeparatorBuilder().setDivider(true)) 
      .addTextDisplayComponents(

      );

    await interaction.editReply({
      components: [finalContainer],
      flags: [MessageFlags.IsComponentsV2],
    });
  },
};