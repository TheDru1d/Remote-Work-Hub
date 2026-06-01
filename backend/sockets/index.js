const { Server } = require("socket.io");
const { getRedisClient } = require("../config/redis");
const { saveMessage } = require("../services/chatStore");

let io = null;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.REACT_APP_URL || "http://localhost:3000",
      credentials: true,
    },
  });

  const redis = getRedisClient();

  // Store active users as Map<userId, Set<socketId>> to allow multiple sockets per user
  const activeUsers = new Map();

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("user:join", async (userId) => {
      socket.userId = userId;

      // Add socket id to the user's set
      const existing = activeUsers.get(userId) || new Set();
      existing.add(socket.id);
      activeUsers.set(userId, existing);

      // Broadcast user online status
      io.emit("user:status", {
        userId,
        status: "online",
        lastSeen: new Date(),
      });

      // Cache in Redis as a JSON array of socket ids
      if (redis) {
        try {
          await redis.hSet(
            "active_users",
            userId,
            JSON.stringify(Array.from(existing)),
          );
        } catch (e) {
          console.warn("Failed to update redis active_users:", e.message);
        }
      }
    });

    socket.on("user:status:update", (data) => {
      io.emit("user:status", {
        userId: socket.userId,
        status: data.status,
        statusMessage: data.statusMessage,
      });
    });

    // Helper: emit to all sockets for a target user
    const emitToUser = (targetUserId, event, payload) => {
      const sockets = activeUsers.get(targetUserId);
      if (!sockets) return;
      for (const sid of sockets) {
        io.to(sid).emit(event, payload);
      }
    };

    // Video Call Events
    socket.on("call:initiate", (data) => {
      const { to, from, roomId, offer } = data;
      emitToUser(to, "call:incoming", { from, roomId, offer });
    });

    socket.on("call:answer", (data) => {
      const { to, from, answer, roomId } = data;
      emitToUser(to, "call:answered", { from, answer, roomId });
    });

    socket.on("call:ice-candidate", (data) => {
      const { to, candidate, roomId } = data;
      emitToUser(to, "call:ice-candidate", { candidate, roomId });
    });

    socket.on("call:end", (data) => {
      const { to, roomId } = data;
      emitToUser(to, "call:ended", { roomId });
    });

    // Chat Events
    socket.on("message:send", (data) => {
      const chatMessage = saveMessage({
        senderId: socket.userId || data.senderId,
        senderName: data.senderName || "Unknown",
        message: data.message,
        channelId: data.channelId || "global",
        timestamp: new Date(),
      });

      if (data.to) {
        emitToUser(data.to, "message:received", chatMessage);
        if (socket.userId) {
          emitToUser(socket.userId, "message:received", chatMessage);
        }
      } else {
        io.emit("message:received", chatMessage);
      }
    });

    socket.on("message:typing", (data) => {
      socket.broadcast.emit("message:typing", {
        userId: socket.userId,
        channelId: data.channelId,
      });
    });

    // Meeting Events
    socket.on("meeting:join", (data) => {
      const { meetingId, userId } = data;
      socket.join(`meeting:${meetingId}`);

      io.to(`meeting:${meetingId}`).emit("meeting:user-joined", {
        userId,
        meetingId,
      });
    });

    socket.on("meeting:leave", (data) => {
      const { meetingId, userId } = data;
      socket.leave(`meeting:${meetingId}`);

      io.to(`meeting:${meetingId}`).emit("meeting:user-left", {
        userId,
        meetingId,
      });
    });

    // Screen Share Events
    socket.on("screen:share:start", (data) => {
      const { meetingId, userId } = data;
      io.to(`meeting:${meetingId}`).emit("screen:share:started", {
        userId,
      });
    });

    socket.on("screen:share:stop", (data) => {
      const { meetingId, userId } = data;
      io.to(`meeting:${meetingId}`).emit("screen:share:stopped", {
        userId,
      });
    });

    socket.on("disconnect", async () => {
      console.log("User disconnected:", socket.id);

      const userId = socket.userId;
      if (userId) {
        const sockets = activeUsers.get(userId);
        if (sockets) {
          sockets.delete(socket.id);
          if (sockets.size === 0) {
            activeUsers.delete(userId);

            io.emit("user:status", {
              userId,
              status: "offline",
              lastSeen: new Date(),
            });

            if (redis) {
              try {
                await redis.hDel("active_users", userId);
              } catch (e) {
                console.warn(
                  "Failed to remove redis active_users entry:",
                  e.message,
                );
              }
            }
          } else {
            // update redis with remaining sockets
            if (redis) {
              try {
                await redis.hSet(
                  "active_users",
                  userId,
                  JSON.stringify(Array.from(sockets)),
                );
              } catch (e) {
                console.warn(
                  "Failed to update redis active_users on disconnect:",
                  e.message,
                );
              }
            }
          }
        }
      }
    });
  });

  return io;
};

const getIO = () => io;

module.exports = { initSocket, getIO };
