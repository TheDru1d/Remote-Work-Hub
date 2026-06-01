# GitHub Copilot Instructions for Remote Work Hub

This document provides guidance for working with the Remote Work Hub codebase.

## Project Overview

Remote Work Hub is a comprehensive MERN stack application featuring:
- Real-time video calls with WebRTC
- Async video messaging
- Team availability tracking
- Virtual meeting rooms
- Productivity analytics
- Chat system with Socket.io

## Architecture

### Backend Structure
- `config/`: Database and service configurations (MongoDB, Redis, S3)
- `controllers/`: Business logic for each feature
- `models/`: MongoDB schemas
- `routes/`: API endpoint definitions
- `middleware/`: Express middleware (auth, error handling)
- `sockets/`: Socket.io event handlers
- `utils/`: Helper functions (JWT, email, etc.)

### Frontend Structure
- `pages/`: Full-page components (Dashboard, Meetings, Chat, etc.)
- `components/`: Reusable UI components (Navbar, Sidebar, etc.)
- `services/`: API and Socket.io service layers
- `context/`: Zustand stores for state management
- `hooks/`: Custom React hooks
- `utils/`: Utility functions

## Development Workflow

### Backend Development
1. Update models in `backend/models/` if changing data structure
2. Create/update controllers in `backend/controllers/`
3. Define routes in `backend/routes/`
4. Add Socket.io events in `backend/sockets/index.js` if needed
5. Update `.env` with any new environment variables

### Frontend Development
1. Create new pages in `frontend/src/pages/` for new features
2. Create reusable components in `frontend/src/components/`
3. Use API services from `frontend/src/services/api.js`
4. Update Zustand stores in `frontend/src/context/store.js` for state
5. Import and use Socket.io events from `frontend/src/services/socket.js`

## Key Technologies

- **Backend**: Express.js, MongoDB, Socket.io, WebRTC, AWS S3
- **Frontend**: React, TailwindCSS, React Query, Zustand
- **Real-time**: Socket.io for messaging, WebRTC for P2P video
- **Authentication**: JWT tokens stored in localStorage
- **Database**: MongoDB for persistence, Redis for caching

## Common Tasks

### Adding a New API Endpoint
1. Create controller in `backend/controllers/`
2. Add route in `backend/routes/`
3. Create API service in `frontend/src/services/api.js`
4. Use in React components with `useQuery` or `useMutation`

### Adding a New Socket.io Event
1. Define listener in `backend/sockets/index.js`
2. Define emitter in `frontend/src/services/socket.js`
3. Use `getSocket()` to emit events in components

### Adding Real-time Features
1. Emit from backend on data change
2. Listen on frontend with `useEffect` and `socket.on()`
3. Update local state on receive
4. Re-emit from frontend if needed for other users

## Running the Application

```bash
# Development
npm run dev

# Separate terminals
npm run server   # Backend only
npm run client   # Frontend only

# Docker
docker-compose up -d
```

## Environment Setup

Copy `.env.example` to `.env` and configure:
- MongoDB connection string
- JWT secret
- AWS S3 credentials
- Redis configuration
- SMTP settings
- API URLs

## Important Notes

- JWT tokens expire based on `JWT_EXPIRE` setting
- WebRTC uses STUN servers from Google by default
- S3 bucket must be created before uploading files
- Redis is used for active user tracking
- Email notifications require SMTP configuration

## Debugging

- Backend logs go to console
- Check Redis cache with Redis CLI: `redis-cli HGETALL active_users`
- Check MongoDB with MongoDB Compass
- Browser DevTools for frontend debugging
- Network tab for API and WebSocket debugging

## Security Considerations

- Always validate JWT tokens in protected routes
- Hash passwords with bcrypt before storing
- Use HTTPS in production
- Store secrets in environment variables
- Implement CORS properly for cross-origin requests

## Performance Tips

- Cache frequent queries in Redis
- Paginate large datasets
- Use React.memo for expensive components
- Optimize WebRTC with bandwidth constraints
- Monitor database query performance

## Testing

Backend: Jest configured in `package.json`
Frontend: React Scripts built-in test runner

Run with: `npm test` in respective directories

## Deployment Checklist

- [ ] All environment variables configured
- [ ] Database backups set up
- [ ] SSL certificates installed
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Error monitoring enabled
- [ ] CDN configured for static assets
- [ ] Logs aggregated
