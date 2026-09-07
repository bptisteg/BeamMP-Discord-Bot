const fs = require('node:fs');
const path = require('node:path');

function collectCommandEntries(commandsPath) {
    commandsPath = path.resolve(commandsPath);
    const entries = [];

    function visit(directory) {
        const files = fs.readdirSync(directory, { withFileTypes: true })
            .sort((left, right) => left.name.localeCompare(right.name));
        for (const file of files) {
            const fullPath = path.join(directory, file.name);
            if (file.isDirectory()) {
                visit(fullPath);
                continue;
            }
            if (!file.name.endsWith('.js')) continue;
            const loaded = require(fullPath);
            const commands = Array.isArray(loaded) ? loaded : [loaded];
            for (const command of commands) {
                if (!command?.data) continue;
                const type = Number(command.data.type || 1);
                const key = type === 2 || type === 3 ? `${command.data.name}:${type}` : command.data.name;
                entries.push({
                    command,
                    data: command.data.toJSON(),
                    key,
                    type,
                    filePath: fullPath,
                    relativePath: path.relative(commandsPath, fullPath).replace(/\\/g, '/')
                });
            }
        }
    }

    visit(commandsPath);
    return entries;
}

module.exports = { collectCommandEntries };
