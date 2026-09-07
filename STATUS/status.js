const { ActivityType } = require('discord.js');

function setBotPresence(client) {
    console.log("[STATUS] ✅ Status set!");

    const baseStatuses = [
        { type: ActivityType.Custom, name: "custom", state: "👀 Did you know we have merch?" },
        { type: ActivityType.Custom, name: "custom", state: "↗️ Check : https://store.beammp.com/" }
    ];

    let statusIndex = 0;

    client.user.setPresence({
        activities: [{ 
            type: ActivityType.Custom, 
            name: "custom", 
            state: "🔗 Discord.js 14.25.1" 
        }],
        status: 'online'
    });

    setTimeout(() => {
        async function updateStatus() {
            statusIndex = (statusIndex + 1) % baseStatuses.length;
            const statusActivity = baseStatuses[statusIndex];
            
            client.user.setPresence({
                activities: [statusActivity],
                status: 'online' 
            });
        }
        updateStatus(); 
        setInterval(updateStatus, 8000);
    }, 8000);
}

module.exports = { setBotPresence };
