const fs = require('node:fs');
const path = require('node:path');

function ensureDirectory(filePath) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function readJson(filePath, fallback = {}) {
    try {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (error) {
        if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
        return fallback;
    }
}

function seedJsonIfMissing(filePath, localFallback, defaultData) {
    if (fs.existsSync(filePath)) return;
    const data = localFallback && fs.existsSync(localFallback)
        ? readJson(localFallback, defaultData)
        : defaultData;
    writeJsonAtomic(filePath, data);
}

function writeJsonAtomic(filePath, data) {
    ensureDirectory(filePath);
    const temporaryPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
    fs.writeFileSync(temporaryPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(temporaryPath, filePath);
}

module.exports = { readJson, seedJsonIfMissing, writeJsonAtomic };
