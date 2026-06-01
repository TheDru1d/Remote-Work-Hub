import io from "socket.io-client";

let socket = null;

export const initSocket = () => {
  if (socket) {
    return socket;
  }

  socket = io(process.env.REACT_APP_SOCKET_URL || "http://localhost:5000", {
    transports: ["websocket", "polling"],
  });

  socket.on("connect", () => {
    console.log("Socket connected");
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected");
  });

  return socket;
};

export const getSocket = () => socket;

export const joinUserSocket = (userId) => {
  if (socket) {
    socket.emit("user:join", userId);
  }
};

export const updateUserStatus = (status, statusMessage) => {
  if (socket) {
    socket.emit("user:status:update", { status, statusMessage });
  }
};

// Video call events
export const initiateCall = (to, from, roomId, offer) => {
  if (socket) {
    socket.emit("call:initiate", { to, from, roomId, offer });
  }
};

export const answerCall = (to, from, answer, roomId) => {
  if (socket) {
    socket.emit("call:answer", { to, from, answer, roomId });
  }
};

export const sendIceCandidate = (to, candidate, roomId) => {
  if (socket) {
    socket.emit("call:ice-candidate", { to, candidate, roomId });
  }
};

export const endCall = (to, roomId) => {
  if (socket) {
    socket.emit("call:end", { to, roomId });
  }
};

// Chat events
export const sendMessage = (message, channelId, senderId, senderName) => {
  if (socket) {
    socket.emit("message:send", {
      message,
      channelId,
      senderId,
      senderName,
    });
  }
};

export const emitTyping = (channelId) => {
  if (socket) {
    socket.emit("message:typing", { channelId });
  }
};

// Meeting events
export const joinMeetingSocket = (meetingId, userId) => {
  if (socket) {
    socket.emit("meeting:join", { meetingId, userId });
  }
};

export const leaveMeetingSocket = (meetingId, userId) => {
  if (socket) {
    socket.emit("meeting:leave", { meetingId, userId });
  }
};

// Screen share events
export const startScreenShare = (meetingId, userId) => {
  if (socket) {
    socket.emit("screen:share:start", { meetingId, userId });
  }
};

export const stopScreenShare = (meetingId, userId) => {
  if (socket) {
    socket.emit("screen:share:stop", { meetingId, userId });
  }
};
