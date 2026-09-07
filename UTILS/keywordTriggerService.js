const fs = require('node:fs');
const path = require('node:path');
const { EmbedBuilder } = require('discord.js');
const { getConfigDir } = require('./configPaths');
const { readJson, seedJsonIfMissing, writeJsonAtomic } = require('./jsonStore');

const DEFAULT_CONFIG = {
    triggers: [],
    cooldownSeconds: 0,
    cooldownScope: 'channel',
    caseInsensitive: true,
    requireWholeWord: false,
    allowedChannels: [],
    blockedChannels: []
};

const cooldowns = new Map();
let cachedConfig = null;
let cachedMtime = 0;

function getConfigPath() {
    return path.join(getConfigDir(), 'keywordsTriggerConfig.json');
}

function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeConfig(config) {
    const normalized = {
        ...DEFAULT_CONFIG,
        ...(config && typeof config === 'object' ? config : {})
    };
    normalized.triggers = Array.isArray(normalized.triggers)
        ? normalized.triggers.filter(trigger => trigger && Array.isArray(trigger.keywords))
        : [];
    normalized.allowedChannels = Array.isArray(normalized.allowedChannels) ? normalized.allowedChannels : [];
    normalized.blockedChannels = Array.isArray(normalized.blockedChannels) ? normalized.blockedChannels : [];
    normalized.cooldownSeconds = Number.isFinite(Number(normalized.cooldownSeconds))
        ? Math.max(0, Math.min(3600, Number(normalized.cooldownSeconds)))
        : 0;
    normalized.cooldownScope = ['channel', 'user', 'userInChannel'].includes(normalized.cooldownScope)
        ? normalized.cooldownScope
        : 'channel';
    normalized.caseInsensitive = normalized.caseInsensitive !== false;
    normalized.requireWholeWord = normalized.requireWholeWord === true;
    return normalized;
}

function compileTrigger(trigger, caseInsensitive, requireWholeWord) {
    const flags = caseInsensitive ? 'i' : '';
    const patterns = trigger.keywords
        .filter(keyword => typeof keyword === 'string' && keyword.trim())
        .map(keyword => {
            const escaped = escapeRegExp(keyword.trim());
            const source = requireWholeWord
                ? `(^|[^A-Za-z0-9_])${escaped}([^A-Za-z0-9_]|$)`
                : escaped;
            return new RegExp(source, flags);
        });
    return { ...trigger, patterns };
}

function loadConfig() {
    const filePath = getConfigPath();
    const fallbackPath = path.join(__dirname, '..', 'utils', 'keywordsTriggerConfig.json');
    seedJsonIfMissing(filePath, fallbackPath, DEFAULT_CONFIG);

    let mtime = 0;
    try {
        mtime = fs.statSync(filePath).mtimeMs;
    } catch {
        cachedConfig = null;
    }

    if (cachedConfig && cachedMtime === mtime) return cachedConfig;

    const config = normalizeConfig(readJson(filePath, DEFAULT_CONFIG));
    cachedConfig = {
        ...config,
        compiledTriggers: config.triggers.map(trigger => compileTrigger(
            trigger,
            config.caseInsensitive,
            config.requireWholeWord
        ))
    };
    cachedMtime = mtime;
    return cachedConfig;
}

function readTriggerConfig() {
    const { compiledTriggers, ...config } = loadConfig();
    return JSON.parse(JSON.stringify(config));
}

function writeTriggerConfig(config) {
    const normalized = normalizeConfig(config);
    writeJsonAtomic(getConfigPath(), normalized);
    cachedConfig = null;
    cachedMtime = 0;
}

function getCooldownKey(message, scope) {
    if (scope === 'user') return message.author.id;
    if (scope === 'userInChannel') return `${message.channelId}:${message.author.id}`;
    return message.channelId;
}

function tryReserveCooldown(key, seconds) {
    if (seconds <= 0) return true;
    const now = Date.now();
    const existing = cooldowns.get(key);
    if (existing && existing > now) return false;
    cooldowns.set(key, now + seconds * 1000);
    return true;
}

function releaseCooldown(key, seconds) {
    if (seconds <= 0) return;
    const expiresAt = cooldowns.get(key);
    if (expiresAt && expiresAt <= Date.now() + seconds * 1000) cooldowns.delete(key);
}

function findMatchingTrigger(content, config) {
    return config.compiledTriggers.find(trigger => {
        if (trigger.enabled === false) return false;
        return trigger.patterns.some(pattern => pattern.test(content));
    });
}

function createTriggerEmbed(trigger) {
    const embed = new EmbedBuilder();
    const data = trigger.embed || {};
    if (data.color) embed.setColor(data.color);
    if (data.title) embed.setTitle(data.title);
    if (data.url) embed.setURL(data.url);
    if (data.description) embed.setDescription(data.description);
    if (data.thumbnail) embed.setThumbnail(data.thumbnail);
    if (data.footer) embed.setFooter(typeof data.footer === 'string' ? { text: data.footer } : data.footer);
    if (data.author) embed.setAuthor(data.author);
    return embed;
}

async function handleMessage(message) {
    if (!message.guild || message.author.bot) return false;

    const config = loadConfig();
    if (config.blockedChannels.includes(message.channelId)) return false;
    if (config.allowedChannels.length > 0 && !config.allowedChannels.includes(message.channelId)) return false;

    const trigger = findMatchingTrigger(message.content, config);
    if (!trigger) return false;

    const key = getCooldownKey(message, config.cooldownScope);
    if (!tryReserveCooldown(key, config.cooldownSeconds)) return false;

    try {
        await message.reply({ embeds: [createTriggerEmbed(trigger)] });
        return true;
    } catch (error) {
        releaseCooldown(key, config.cooldownSeconds);
        throw error;
    }
}

module.exports = {
    handleMessage,
    loadConfig,
    readTriggerConfig,
    writeTriggerConfig,
    createTriggerEmbed
};
