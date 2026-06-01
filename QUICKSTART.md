# Quick Start Guide - Remote Work Hub

## 🚀 Getting Started in 5 Minutes

### Step 1: Configure Environment Variables

```bash
# Copy the template
cp .env.example .env

# Edit .env with your values:
nano .env
```

**Required Configuration:**

```
# Backend
PORT=5000
MONGODB_URI=mongodb://localhost:27017/remote-work-hub
JWT_SECRET=your-secret-key-here
REDIS_HOST=localhost
REDIS_PORT=6379
```

### Step 2: Start the Services

**Option A: Development Mode (Recommended)**

```bash
npm run dev
```

This runs both backend and frontend with hot-reload.

**Option B: Separate Terminals**

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

**Option C: Docker Compose (Includes Database)**

```bash
docker-compose up -d
```

### Step 3: Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379

### Step 4: Create an Account

1. Open http://localhost:3000
2. Click "Register"
3. Create your own account with an email and password of your choice.

## 📋 Available Scripts

```bash
# Root commands
npm run dev              # Run both backend and frontend
npm run server          # Backend only
npm run client          # Frontend only
npm run install-all     # Install all dependencies

# Backend commands (from /backend)
npm start               # Production mode
npm run dev             # Development with nodemon
npm test               # Run tests

# Frontend commands (from /frontend)
npm start              # Development server
npm run build          # Production build
npm test              # Run tests
```

## 🛠️ Development Tips

### Adding a New API Endpoint

1. Create controller in `backend/controllers/`
2. Create route in `backend/routes/`
3. Use in frontend via `api.js`

Example:

```javascript
// backend/controllers/example.js
exports.getExample = async (req, res) => {
  res.json({ message: "Hello" });
};

// backend/routes/example.js
router.get("/example", getExample);

// frontend/src/services/api.js
export const exampleService = {
  getExample: () => api.get("/example"),
};
```

### Real-time Socket Events

Edit `backend/sockets/index.js` to add events:

```javascript
socket.on("my:event", (data) => {
  io.emit("my:response", data);
});
```

Use in frontend:

```javascript
import { getSocket } from "./services/socket";

const socket = getSocket();
socket.on("my:response", (data) => {
  console.log(data);
});
```

## 📁 Project Structure

```
remote-work-hub/
├── backend/           # Express.js server
│   ├── config/        # Database configs
│   ├── controllers/    # Route handlers
│   ├── models/        # MongoDB schemas
│   ├── routes/        # API routes
│   ├── sockets/       # WebSocket handlers
│   └── server.js      # Entry point
├── frontend/          # React application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/   # Zustand stores
│   │   └── App.js
│   └── public/
├── docker-compose.yml # Container setup
└── README.md          # Full documentation
```

## 🐛 Troubleshooting

### "Cannot find module" errors

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Port already in use

```bash
# Change ports in .env
PORT=5001        # Backend
# Frontend: Ctrl+C and npm run client
```

### MongoDB connection error

```bash
# Check MongoDB is running
mongo --version

# For Docker:
docker-compose up -d mongodb redis
```

### Redis connection error

```bash
# Check Redis is running
redis-cli ping  # Should return PONG

# For Docker:
docker-compose up -d redis
```

## 📚 Additional Resources

- [Full Documentation](./README.md)
- [API Documentation](./README.md#-api-endpoints)
- [Architecture Guide](./.github/copilot-instructions.md)
- [Express.js Docs](https://expressjs.com)
- [React Docs](https://react.dev)
- [Socket.io Docs](https://socket.io/docs)
- [MongoDB Docs](https://docs.mongodb.com)

## 🎯 Next Steps

1. **Customize**: Update the dashboard in `frontend/src/pages/DashboardPage.js`
2. **Add Features**: Follow the "Adding API Endpoint" pattern
3. **Deploy**: Use `docker-compose` for production with .env.production
4. **Secure**: Update JWT_SECRET and all credentials before deployment

## 💡 Tips

- Use VS Code Command Palette (Ctrl+Shift+P) to run tasks
- Open `Tasks: Run Task` and select "Development (Both)"
- Check logs in terminal for errors
- Use browser DevTools for frontend debugging
- Use Postman/Thunder Client for API testing

---

**Happy coding! 🎉**

For issues or questions, check the full README.md or the GitHub issues page.
