const { getDiscordConfig } = require('./appConfig');

function logError(context, error, client = null) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[ERROR] ${context}:`, error);
    const channel = client?.channels?.cache?.get(getDiscordConfig().logChannelId);
    if (!channel?.isTextBased?.()) return;
    channel.send(`[${context}] ${message}`).catch(logErrorToConsole);
}

function logErrorToConsole(error) {
    console.error('[ERROR] Failed to send error log:', error);
}

function logInfo(message) {
    console.log(`[INFO] ${message}`);
}

module.exports = { logError, logInfo };
