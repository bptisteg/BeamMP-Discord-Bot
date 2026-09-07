const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');

function resolveConfigPath(configPath) {
    const configuredPath = configPath || 'mounted_settings';
    return path.isAbsolute(configuredPath)
        ? configuredPath
        : path.resolve(projectRoot, configuredPath);
}

function getDiscordConfig() {
    return {
        logChannelId: process.env.LOG_CHANNEL_ID || '1523680568766763059',
        ticketsChannelId: process.env.TICKETS_CHANNEL_ID || '1546558100205731982',
        teamRoleId: process.env.TEAM_ROLE_ID || '1487489159181369545',
        supportTeamRoleId: process.env.SUPPORT_TEAM_ROLE_ID || '1196810736467460177',
        debugWebhookUrl: process.env.DEBUG_WEBHOOK_URL || ''
    };
}

function validateEnvironment({ requireClientId = false } = {}) {
    const required = ['BOT_TOKEN'];
    if (requireClientId) required.push('CLIENT_ID');
    const missing = required.filter(name => !process.env[name]);
    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
}

module.exports = { projectRoot, resolveConfigPath, getDiscordConfig, validateEnvironment };
