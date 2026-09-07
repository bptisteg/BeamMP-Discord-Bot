const { handleMessage } = require('../UTILS/keywordTriggerService');

async function handleMessageKeywords(message) {
  return handleMessage(message);
}

module.exports = { handleMessageKeywords };


