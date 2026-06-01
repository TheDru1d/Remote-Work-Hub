import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FiHome,
  FiVideo,
  FiMessageSquare,
  FiUsers,
  FiBarChart,
  FiCalendar,
} from "react-icons/fi";
import { useUiStore, useAuthStore } from "../context/store";

function Sidebar() {
  const location = useLocation();
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);

  const menuItems = [
    { path: "/dashboard", icon: FiHome, label: "Dashboard" },
    { path: "/meetings", icon: FiCalendar, label: "Meetings" },
    { path: "/teams", icon: FiUsers, label: "Teams" },
    { path: "/call/default", icon: FiVideo, label: "Video Call" },
    { path: "/chat", icon: FiMessageSquare, label: "Chat" },
    { path: "/availability", icon: FiUsers, label: "Availability" },
  ];

  const authUser = useAuthStore((s) => s.user);
  // If admin, add Users management link
  if (authUser?.role === "admin") {
    menuItems.splice(4, 0, { path: "/users", icon: FiUsers, label: "Users" });
  }

  return (
    <aside
      className={`${
        sidebarOpen ? "w-64" : "w-20"
      } bg-gray-900 text-white transition-all duration-300 flex flex-col`}
    >
      <div className="p-6 border-b border-gray-800">
        <h1 className={`font-bold ${sidebarOpen ? "text-2xl" : "text-lg"}`}>
          {sidebarOpen ? "RWH" : "⚡"}
        </h1>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:bg-gray-800"
              }`}
              title={item.label}
            >
              <Icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
