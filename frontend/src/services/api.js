import axios from "axios";

const rawApiUrl = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = rawApiUrl.replace(/\/$/, "").endsWith("/api")
  ? rawApiUrl.replace(/\/$/, "")
  : `${rawApiUrl.replace(/\/$/, "")}/api`;

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Service
export const authService = {
  register: (name, email, password) =>
    api.post("/auth/register", { name, email, password }),
  login: (email, password) => api.post("/auth/login", { email, password }),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
};

// User Service
export const userService = {
  getAllUsers: () => api.get("/users"),
  getUser: (id) => api.get(`/users/${id}`),
  updateUserStatus: (id, status, statusMessage) =>
    api.put(`/users/${id}/status`, { status, statusMessage }),
  getTeamAvailability: (teamId) =>
    api.get(`/users/team/${teamId}/availability`),
  searchUsers: (query) => api.get("/users/search", { params: { query } }),
};

// Team Service
export const teamService = {
  getAllTeams: () => api.get("/teams"),
  getTeam: (id) => api.get(`/teams/${id}`),
  createTeam: (data) => api.post("/teams", data),
  addMember: (teamId, userId, role) =>
    api.post(`/teams/${teamId}/members`, { userId, role }),
  removeMember: (teamId, userId) =>
    api.delete(`/teams/${teamId}/members/${userId}`),
  updateMemberRole: (teamId, userId, role) =>
    api.put(`/teams/${teamId}/members/${userId}`, { role }),
  updateTeam: (teamId, data) => api.put(`/teams/${teamId}`, data),
};

// Meeting Service
export const meetingService = {
  createMeeting: (data) => api.post("/meetings", data),
  getMeetings: () => api.get("/meetings"),
  getUserMeetings: (userId) => api.get(`/meetings/user/${userId}`),
  updateMeetingStatus: (id, status) =>
    api.put(`/meetings/${id}/status`, { status }),
  joinMeeting: (id) => api.post(`/meetings/${id}/join`),
  leaveMeeting: (id) => api.post(`/meetings/${id}/leave`),
  deleteMeeting: (id) => api.delete(`/meetings/${id}`),
};

// Video Message Service
export const videoMessageService = {
  createVideoMessage: (formData) =>
    api.post("/video-messages", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getVideoMessages: (params) => api.get("/video-messages", { params }),
  markAsRead: (id) => api.put(`/video-messages/${id}/read`),
  deleteVideoMessage: (id) => api.delete(`/video-messages/${id}`),
};

// Chat Service
export const chatService = {
  getMessages: (channelId = "global") =>
    api.get("/chat/messages", { params: { channelId } }),
};

// Analytics Service
export const analyticsService = {
  getUserAnalytics: (userId, params) =>
    api.get(`/analytics/user/${userId}`, { params }),
  getTeamAnalytics: (teamId, params) =>
    api.get(`/analytics/team/${teamId}`, { params }),
  recordActivity: (data) => api.post("/analytics/activity", data),
  getProductivitySummary: (days) =>
    api.get("/analytics/summary", { params: { days } }),
};

export default api;
