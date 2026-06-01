import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { teamService, userService } from "../services/api";
import { useAuthStore } from "../context/store";

function TeamsPage() {
  const queryClient = useQueryClient();
  const { data: teams, isLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: () => teamService.getAllTeams().then((r) => r.data),
  });
  const { data: users } = useQuery({
    queryKey: ["allUsers"],
    queryFn: () => userService.getAllUsers().then((r) => r.data),
  });

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const { user } = useAuthStore();
  const isAdmin = user?.role === "admin";

  const createTeam = async (e) => {
    e.preventDefault();
    try {
      await teamService.createTeam({ name, description });
      setName("");
      setDescription("");
      setCreating(false);
      queryClient.invalidateQueries(["teams"]);
    } catch (err) {
      console.error(err);
      alert("Failed to create team");
    }
  };

  const startEdit = (team) => {
    setEditingId(team._id);
    setEditName(team.name);
    setEditDescription(team.description || "");
  };

  const saveEdit = async (teamId) => {
    try {
      await teamService.updateTeam(teamId, {
        name: editName,
        description: editDescription,
      });
      setEditingId(null);
      queryClient.invalidateQueries(["teams"]);
    } catch (err) {
      console.error(err);
      alert("Failed to update team");
    }
  };

  const addMember = async (teamId, userId) => {
    try {
      await teamService.addMember(teamId, userId, "member");
      queryClient.invalidateQueries(["teams"]);
      queryClient.invalidateQueries(["users"]);
    } catch (err) {
      console.error(err);
      alert("Failed to add member");
    }
  };

  const removeMember = async (teamId, userId) => {
    try {
      await teamService.removeMember(teamId, userId);
      queryClient.invalidateQueries(["teams"]);
      queryClient.invalidateQueries(["users"]);
    } catch (err) {
      console.error(err);
      alert("Failed to remove member");
    }
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto bg-gray-50 p-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold">Teams</h1>
              {isAdmin && (
                <button
                  onClick={() => setCreating((s) => !s)}
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  {creating ? "Cancel" : "New Team"}
                </button>
              )}
            </div>

            {creating && (
              <form
                className="bg-white rounded-lg shadow p-6 mb-6"
                onSubmit={createTeam}
              >
                <div className="mb-3">
                  <label className="block text-sm font-medium">Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 block w-full border rounded px-3 py-2"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="block text-sm font-medium">
                    Description
                  </label>
                  <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 block w-full border rounded px-3 py-2"
                  />
                </div>
                <button className="bg-green-600 text-white px-4 py-2 rounded">
                  Create
                </button>
              </form>
            )}

            <div className="bg-white rounded-lg shadow p-6">
              {isLoading ? (
                <p>Loading teams...</p>
              ) : !teams || teams.length === 0 ? (
                <p className="text-sm text-gray-500">No teams found</p>
              ) : (
                teams.map((team) => (
                  <div key={team._id} className="border-b py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">{team.name}</h3>
                        <p className="text-sm text-gray-500">
                          {team.description}
                        </p>
                      </div>
                      <div className="space-x-2">
                        {isAdmin && (
                          <button
                            onClick={() => startEdit(team)}
                            className="px-3 py-1 bg-yellow-400 rounded"
                          >
                            Edit
                          </button>
                        )}
                      </div>
                    </div>

                    {editingId === team._id && (
                      <div className="mt-3">
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="border rounded px-2 py-1 mr-2"
                        />
                        <input
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="border rounded px-2 py-1 mr-2"
                        />
                        <button
                          onClick={() => saveEdit(team._id)}
                          className="px-3 py-1 bg-green-600 text-white rounded"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1 bg-gray-300 rounded ml-2"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    <div className="mt-3">
                      <h4 className="font-semibold">Members</h4>
                      <div className="flex items-center space-x-2 mt-2">
                        {isAdmin ? (
                          <select
                            onChange={(e) =>
                              addMember(team._id, e.target.value)
                            }
                            className="border rounded px-2 py-1"
                          >
                            <option value="">Add member...</option>
                            {users &&
                              users.map((u) => (
                                <option key={u._id} value={u._id}>
                                  {u.name} ({u.email})
                                </option>
                              ))}
                          </select>
                        ) : (
                          <div className="text-sm text-gray-500">
                            Only admins can manage members
                          </div>
                        )}
                      </div>
                      <div className="mt-2">
                        {team.members && team.members.length > 0 ? (
                          <ul>
                            {team.members.map((m) => (
                              <li
                                key={m.user._id}
                                className="flex items-center justify-between py-1"
                              >
                                <div>
                                  {m.user.name}{" "}
                                  <span className="text-sm text-gray-500">
                                    {m.role}
                                  </span>
                                </div>
                                {isAdmin ? (
                                  <button
                                    onClick={() =>
                                      removeMember(team._id, m.user._id)
                                    }
                                    className="text-red-600"
                                  >
                                    Remove
                                  </button>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-500">No members</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default TeamsPage;
