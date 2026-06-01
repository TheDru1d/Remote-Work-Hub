const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const connectDB = require("./config/db");
const { connectRedis } = require("./config/redis");
const { initSocket } = require("./sockets");
const errorHandler = require("./middleware/errorHandler");

// Import routes
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const meetingRoutes = require("./routes/meetings");
const videoMessageRoutes = require("./routes/videoMessages");
const analyticsRoutes = require("./routes/analytics");
const teamRoutes = require("./routes/teams");
const chatRoutes = require("./routes/chat");
const { clearAll: clearChatHistory } = require("./services/chatStore");

const app = express();
const server = http.createServer(app);

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Socket.io
initSocket(server);

// Database connections
const startServer = async () => {
  await connectDB();
  await connectRedis();

  // Start server
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/video-messages", videoMessageRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/chat", chatRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

startServer().catch((error) => {
  console.error(`Server startup failed: ${error.message}`);
  process.exit(1);
});

process.on("SIGINT", async () => {
  console.log("Clearing ephemeral chat history before shutdown");
  clearChatHistory();
  process.exit(0);
});

module.exports = server;
