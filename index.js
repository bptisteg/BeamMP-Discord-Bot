const { Events, Client, GatewayIntentBits, Collection } = require('discord.js');
const path = require('path');
require("dotenv").config();
const {setBotPresence} = require('./STATUS/status.js');
const interactionCreate = require('./EVENTS/InteractionCreate');
const { collectCommandEntries } = require('./UTILS/commandLoader.js');
const { logError } = require('./UTILS/logger.js');
const { validateEnvironment } = require('./UTILS/appConfig.js');
console.log("[BOT] Starting the bot...");

//------------------------------------------------------------------LOGIQUE INTENTS BOT---------------------------------------
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});
client.commands = new Collection();
client.contextMenus = new Collection();

try {
    validateEnvironment();
} catch (error) {
    logError('Startup validation', error);
    process.exit(1);
}
//------------------------------------------------------------------LOGIQUE COMMANDS BOT---------------------------------------
const commandsPath = path.join(__dirname, 'COMMANDS');
for (const entry of collectCommandEntries(commandsPath)) {
    const collection = entry.type === 2 || entry.type === 3 ? client.contextMenus : client.commands;
    if (collection.has(entry.key)) {
        throw new Error(`Duplicate command name: ${entry.key}`);
    }
    collection.set(entry.key, entry.command);
    console.log(`- Loaded command: ${entry.data.name} (${entry.relativePath})`);
}

//------------------------------------------------------------------BOT LOGIN + FONCTION SET STATUS---------------------------------------
client.once(Events.ClientReady, async () => {
    try {
        console.log("[BOT] ✅ The bot is ready!");
        console.log(`[BOT] ✅ Connected as ${client.user.tag}`);

        setBotPresence(client);
        const commands = await client.application.commands.fetch();
        const slashCommands = commands.filter(cmd => cmd.type === 1).size;
        const contextMenus = commands.filter(cmd => cmd.type === 2 || cmd.type === 3).size;
        console.log(`[COMMANDS] ✅ ${slashCommands} slash commands and ${contextMenus} context menus loaded`);
    } catch (error) {
        logError('Client ready', error, client);
    }
});
//------------------------------------------------------------------LOGIQUE EVENTS BOT + INFO LOGIN---------------------------------------
console.log("[INFO] Attempting to connect...");
client.login(process.env.BOT_TOKEN)
    .then(() => console.log("[INFO] Connection successful!"))
    .catch(err => logError('Discord connection', err, client));


//----------------------------------Trigger Keyword Handler---------------------------------------
client.on(Events.InteractionCreate, interaction => {
    interactionCreate.execute(interaction, client).catch(error => logError('Interaction routing', error, client));
});
const { handleMessageKeywords } = require('./EVENTS/TriggerKeywordHandler.js');

client.on(Events.MessageCreate, async (message) => {

    try {
        await handleMessageKeywords(message);
    } catch (error) {
        logError('Message keyword handler', error, client);
    }

});

process.on('unhandledRejection', error => logError('Unhandled promise rejection', error, client));