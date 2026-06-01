const channels = new Map();

const ensureChannel = (channelId = "global") => {
  if (!channels.has(channelId)) {
    channels.set(channelId, []);
  }
  return channels.get(channelId);
};

const saveMessage = ({
  senderId,
  senderName,
  message,
  channelId = "global",
  timestamp = new Date(),
}) => {
  const channel = ensureChannel(channelId);
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    senderId,
    senderName,
    message,
    channelId,
    timestamp,
  };
  channel.push(entry);
  return entry;
};

const getMessages = (channelId = "global") => {
  const channel = ensureChannel(channelId);
  return [...channel];
};

const clearAll = () => {
  channels.clear();
};

module.exports = {
  saveMessage,
  getMessages,
  clearAll,
};
