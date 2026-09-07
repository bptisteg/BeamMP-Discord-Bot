const path = require('path');
const { resolveConfigPath } = require('./appConfig');
const { seedJsonIfMissing } = require('./jsonStore');

function getConfigDir() {
    const configPath = resolveConfigPath(process.env.CONFIG_VOLUME_PATH);
    return configPath;
}

function getDataDir() {
    const configPath = getConfigDir();
    const dataDir = path.join(configPath, 'data');
    return dataDir;
}

module.exports = {
    getConfigDir,
    getDataDir,
    seedJsonIfMissing
};

