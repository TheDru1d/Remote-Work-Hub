import { create } from "zustand";

const storedToken = sessionStorage.getItem("token");
const storedUser = sessionStorage.getItem("user");
const initialUser = storedUser ? JSON.parse(storedUser) : null;

export const useAuthStore = create((set) => ({
  user: initialUser,
  token: storedToken,
  setAuth: (user, token) => {
    sessionStorage.setItem("token", token);
    sessionStorage.setItem("user", JSON.stringify(user));
    set({ user, token });
  },
  logout: () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    set({ user: null, token: null });
  },
}));

export const useUserStore = create((set) => ({
  users: [],
  teamAvailability: [],
  setUsers: (users) => set({ users }),
  setTeamAvailability: (availability) =>
    set({ teamAvailability: availability }),
}));

export const useCallStore = create((set) => ({
  activeCall: null,
  participants: [],
  screenShare: null,
  setActiveCall: (call) => set({ activeCall: call }),
  addParticipant: (participant) =>
    set((state) => ({ participants: [...state.participants, participant] })),
  removeParticipant: (participantId) =>
    set((state) => ({
      participants: state.participants.filter((p) => p.id !== participantId),
    })),
  setScreenShare: (screenShare) => set({ screenShare }),
}));

export const useUiStore = create((set) => ({
  sidebarOpen: true,
  darkMode: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
}));
