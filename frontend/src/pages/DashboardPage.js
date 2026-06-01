import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { authService } from "../services/api";
import { initSocket, joinUserSocket } from "../services/socket";
import { useAuthStore } from "../context/store";
import { userService } from "../services/api";
import { updateUserStatus as emitUserStatus } from "../services/socket";
import { useQueryClient } from "@tanstack/react-query";

function DashboardPage() {
  const { data: user, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => authService.getMe(),
  });
  const queryClient = useQueryClient();
  const [status, setStatus] = useState(user?.data?.status || "offline");

  useEffect(() => {
    const socket = initSocket();
    if (user?.data) {
      joinUserSocket(user.data._id);
    }
  }, [user]);

  useEffect(() => {
    setStatus(user?.data?.status || "offline");
  }, [user]);

  const handleToggleStatus = async () => {
    if (!user?.data) return;
    const newStatus = status === "online" ? "offline" : "online";
    setStatus(newStatus);
    try {
      await userService.updateUserStatus(user.data._id, newStatus, "");
      queryClient.invalidateQueries(["me"]);
      emitUserStatus(newStatus, "");
    } catch (err) {
      console.error("Failed to update status", err);
      // revert UI on error
      setStatus((s) => (s === "online" ? "offline" : "online"));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar user={user?.data} />
        <main className="flex-1 overflow-auto bg-gray-50 p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">
              Welcome, {user?.data?.name}!
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-2">Quick Stats</h3>
                <div className="flex items-center space-x-4">
                  <div className="text-gray-600">Status:</div>
                  <button
                    onClick={handleToggleStatus}
                    className={`relative inline-flex items-center h-6 rounded-full w-12 transition-colors focus:outline-none ${status === "online" ? "bg-green-500" : "bg-gray-300"}`}
                    aria-pressed={status === "online"}
                    title={status === "online" ? "Set Offline" : "Set Online"}
                  >
                    <span
                      className={`inline-block w-5 h-5 transform bg-white rounded-full shadow transition-transform ${status === "online" ? "translate-x-6" : "translate-x-0"}`}
                    />
                  </button>
                  <div className="font-bold text-gray-800">
                    {status === "online" ? "Online" : "Offline"}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-2">
                  Upcoming Meetings
                </h3>
                <p className="text-gray-600">Check your calendar</p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-2">Team Members</h3>
                <p className="text-gray-600">View availability</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardPage;
