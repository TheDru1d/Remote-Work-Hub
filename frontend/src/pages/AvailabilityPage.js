import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { authService, teamService, userService } from "../services/api";

function AvailabilityPage() {
  const [selectedTeamId, setSelectedTeamId] = useState(null);
  const [selectedTeamName, setSelectedTeamName] = useState("");

  const {
    data: meData,
    isLoading: isMeLoading,
    error: meError,
  } = useQuery({
    queryKey: ["me"],
    queryFn: () => authService.getMe().then((res) => res.data),
  });

  const {
    data: allTeams,
    isLoading: isAllTeamsLoading,
    error: allTeamsError,
  } = useQuery({
    queryKey: ["allTeams"],
    queryFn: () => teamService.getAllTeams().then((res) => res.data),
  });

  const {
    data: availability,
    isLoading: isAvailabilityLoading,
    error: availabilityError,
    refetch: refetchAvailability,
  } = useQuery({
    queryKey: ["teamAvailability", selectedTeamId],
    queryFn: () =>
      userService.getTeamAvailability(selectedTeamId).then((res) => res.data),
    enabled: Boolean(selectedTeamId),
  });

  useEffect(() => {
    if (!selectedTeamId) {
      const teamsToShow = meData?.teams?.length > 0 ? meData.teams : allTeams;
      if (teamsToShow?.length > 0) {
        const firstTeam = teamsToShow[0];
        setSelectedTeamId(firstTeam._id || firstTeam.id);
        setSelectedTeamName(firstTeam.name || "My Team");
      }
    }
  }, [meData, allTeams, selectedTeamId]);

  useEffect(() => {
    if (selectedTeamId) {
      refetchAvailability();
    }
  }, [selectedTeamId, refetchAvailability]);

  const handleTeamChange = (event) => {
    const teamId = event.target.value;
    const teamsToShow = meData?.teams?.length > 0 ? meData.teams : allTeams;
    const team = teamsToShow?.find((t) => t._id === teamId || t.id === teamId);
    setSelectedTeamId(teamId);
    setSelectedTeamName(team?.name || "Selected Team");
  };

  const renderStatusBadge = (status) => {
    const statusMap = {
      online: "bg-green-100 text-green-800",
      away: "bg-yellow-100 text-yellow-800",
      busy: "bg-red-100 text-red-800",
      offline: "bg-gray-100 text-gray-700",
    };
    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusMap[status] || statusMap.offline}`}
      >
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </span>
    );
  };

  const renderLastSeen = (lastSeen) => {
    if (!lastSeen) {
      return "Never seen";
    }
    return new Date(lastSeen).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto bg-gray-50 p-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-bold">Team Availability</h1>
                <p className="text-gray-600 mt-2">
                  View your team members and their current online/offline
                  status.
                </p>
              </div>
              <div className="w-full md:w-auto">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Team
                </label>
                <select
                  value={selectedTeamId || ""}
                  onChange={handleTeamChange}
                  className="w-full md:w-72 border border-gray-300 rounded-lg px-4 py-2 bg-white"
                >
                  <option value="" disabled>
                    Choose a team
                  </option>
                  {(meData?.teams?.length > 0 ? meData.teams : allTeams)?.map(
                    (team) => (
                      <option
                        key={team._id || team.id}
                        value={team._id || team.id}
                      >
                        {team.name || "Unnamed Team"}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold">
                    {selectedTeamName || "Team Members"}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {selectedTeamId
                      ? "Online/offline status for your selected team."
                      : "Please select a team to view availability."}
                  </p>
                </div>
                <button
                  onClick={refetchAvailability}
                  disabled={!selectedTeamId || isAvailabilityLoading}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  Refresh
                </button>
              </div>

              {isMeLoading || isAvailabilityLoading ? (
                <div className="text-center py-20 text-gray-500">
                  Loading availability...
                </div>
              ) : meError ? (
                <div className="text-center py-20 text-red-600">
                  Failed to load your profile.
                </div>
              ) : availabilityError ? (
                <div className="text-center py-20 text-red-600">
                  Failed to load availability.
                </div>
              ) : !selectedTeamId ? (
                <div className="text-center py-20 text-gray-500">
                  No team selected yet.
                </div>
              ) : availability?.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                  No members available for this team.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {availability.map((member) => (
                    <div
                      key={member.userId}
                      className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold">
                            {member.name}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {member.email}
                          </p>
                        </div>
                        {renderStatusBadge(member.status)}
                      </div>
                      <div className="space-y-3 text-sm text-gray-700">
                        <div>
                          <span className="font-semibold">
                            Status message:{" "}
                          </span>
                          {member.statusMessage || "No message"}
                        </div>
                        <div>
                          <span className="font-semibold">Last seen: </span>
                          {renderLastSeen(member.lastSeen)}
                        </div>
                        <div>
                          <span className="font-semibold">Working hours: </span>
                          {member.workingHours?.startTime} -{" "}
                          {member.workingHours?.endTime} (
                          {member.workingHours?.timezone || "UTC"})
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AvailabilityPage;
