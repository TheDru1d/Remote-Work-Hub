# Remote Work Hub

An all-in-one remote work platform featuring video calls, async video messages, team availability tracking, meeting rooms, and productivity analytics.

## 🚀 Features

- **Video Calls**: Real-time video communication using WebRTC
- **Async Video Messages**: Record and send video messages to team members
- **Team Availability**: Real-time status tracking and working hours display
- **Meeting Rooms**: Schedule and manage virtual meeting spaces
- **Screen Sharing**: Share your screen during calls and meetings
- **Productivity Analytics**: Track metrics like call duration, messages, and productive hours
- **Chat**: Real-time messaging with Socket.io
- **User Authentication**: JWT-based secure authentication

## 🛠️ Tech Stack

### Backend

- **Node.js** with Express.js
- **MongoDB** for data storage
- **Redis** for caching and real-time data
- **Socket.io** for real-time communication
- **WebRTC** for peer-to-peer video
- **AWS S3** for video storage
- **JWT** for authentication

### Frontend

- **React** 18
- **React Router** for navigation
- **TailwindCSS** for styling
- **Socket.io Client** for real-time updates
- **React Query** for data fetching
- **Zustand** for state management
- **Recharts** for analytics visualization

## 📋 Prerequisites

- Docker
- Docker Compose
- Optional: Git to clone the repository

## 🔧 Launch with Docker

### 1. Clone the repository

```bash
cd /home/kali/Documents/Project_New
```

### 2. Build and start the backend

```bash
sudo docker-compose up -d --build backend
```

### 3. Build and start the frontend

```bash
sudo docker-compose up -d --build frontend
```

### 4. Verify services

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:3000`
- MongoDB: `localhost:27017`
- Redis: `localhost:6379`

### 5. Stop containers

```bash
sudo docker-compose down
```

> If you want to start the full stack together, run:
>
> ```bash
> sudo docker-compose up -d --build
> ```

## 📁 Project Structure

```
remote-work-hub/
├── backend/
│   ├── config/           # Database and external service configs
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Express middleware
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── sockets/          # Socket.io setup
│   ├── utils/            # Utility functions
│   └── server.js         # Entry point
├── frontend/
│   ├── public/           # Static files
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API and socket services
│   │   ├── context/      # State management
│   │   ├── hooks/        # Custom React hooks
│   │   ├── utils/        # Utility functions
│   │   ├── styles/       # Global styles
│   │   └── App.js        # Main app component
│   └── package.json
├── docker-compose.yml    # Docker configuration
└── README.md
```

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Default Admin Login

For local development, you can sign in with:

- Email: `admin@example.com`
- Password: `admin123`

These can be overridden with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id/status` - Update user status
- `GET /api/users/team/:teamId/availability` - Get team availability
- `GET /api/users/search` - Search users

### Meetings

- `POST /api/meetings` - Create meeting
- `GET /api/meetings` - Get all meetings
- `GET /api/meetings/user/:userId` - Get user's meetings
- `PUT /api/meetings/:id/status` - Update meeting status
- `POST /api/meetings/:id/join` - Join meeting
- `POST /api/meetings/:id/leave` - Leave meeting

### Video Messages

- `POST /api/video-messages` - Create video message
- `GET /api/video-messages` - Get video messages
- `PUT /api/video-messages/:id/read` - Mark as read
- `DELETE /api/video-messages/:id` - Delete message

### Analytics

- `GET /api/analytics/user/:userId` - Get user analytics
- `GET /api/analytics/team/:teamId` - Get team analytics
- `POST /api/analytics/activity` - Record activity
- `GET /api/analytics/summary` - Get productivity summary

## 🔄 Socket.io Events

### User Events

- `user:join` - User joins the platform
- `user:status:update` - User status changes
- `user:status` - Broadcast user status

### Call Events

- `call:initiate` - Initiate a video call
- `call:incoming` - Incoming call notification
- `call:answer` - Answer a call
- `call:answered` - Call answered notification
- `call:ice-candidate` - ICE candidate for WebRTC
- `call:end` - End call

### Meeting Events

- `meeting:join` - Join a meeting
- `meeting:user-joined` - User joined meeting
- `meeting:leave` - Leave meeting
- `meeting:user-left` - User left meeting

### Screen Share Events

- `screen:share:start` - Start screen sharing
- `screen:share:started` - Screen share started
- `screen:share:stop` - Stop screen sharing
- `screen:share:stopped` - Screen share stopped

### Chat Events

- `message:send` - Send message
- `message:received` - Receive message
- `message:typing` - User typing indicator

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- CORS protection
- Helmet.js for HTTP headers
- Rate limiting
- Input validation and sanitization

## 📊 Database Models

- **User**: User accounts and profiles
- **Team**: Team management
- **Meeting**: Meeting scheduling
- **MeetingRoom**: Virtual meeting spaces
- **Channel**: Chat channels
- **Message**: Text messages
- **VideoMessage**: Async video messages
- **Analytics**: User activity tracking

## 🧪 Testing

```bash
# Run backend tests
cd backend && npm test

# Run frontend tests
cd frontend && npm test
```

## 📝 Environment Variables

See `.env.example` for all required environment variables:

- `PORT` - Backend server port
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `REDIS_HOST` / `REDIS_PORT` - Redis configuration
- `AWS_*` - AWS S3 credentials
- `SMTP_*` - Email configuration
- `REACT_APP_API_URL` - Frontend API URL
- `REACT_APP_SOCKET_URL` - Frontend Socket.io URL

## 🚢 Deployment

### Using Docker Compose

```bash
docker-compose up -d
```

### Manual Deployment

1. Set up MongoDB and Redis
2. Configure environment variables
3. Build frontend: `cd frontend && npm run build`
4. Start backend: `cd backend && npm start`
5. Serve frontend from build folder

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com)
- [React Documentation](https://react.dev)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Socket.io Documentation](https://socket.io/docs)
- [WebRTC Documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- [TailwindCSS Documentation](https://tailwindcss.com)

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests.

## 📞 Support

For support, please open an issue in the repository.

---

Built with ❤️ for remote teams
