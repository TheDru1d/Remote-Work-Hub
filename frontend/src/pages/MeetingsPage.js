import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { meetingService, userService } from "../services/api";
import { toast } from "react-toastify";

function MeetingsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: "",
    description: "",
    scheduledStart: "",
    scheduledEnd: "",
    participantIds: [],
  });

  const {
    data: meetings,
    isLoading: isMeetingsLoading,
    error: meetingsError,
  } = useQuery({
    queryKey: ["meetings"],
    queryFn: () => meetingService.getMeetings().then((res) => res.data),
  });

  const {
    data: users,
    isLoading: isUsersLoading,
    error: usersError,
  } = useQuery({
    queryKey: ["users"],
    queryFn: () => userService.getAllUsers().then((res) => res.data),
  });

  const createMeetingMutation = useMutation({
    mutationFn: (meetingData) => meetingService.createMeeting(meetingData),
    onSuccess: () => {
      toast.success("Meeting created successfully");
      setForm({
        title: "",
        description: "",
        scheduledStart: "",
        scheduledEnd: "",
        participantIds: [],
      });
      queryClient.invalidateQueries(["meetings"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create meeting");
    },
  });

  const upcomingMeetings = useMemo(() => {
    if (!meetings) return [];
    const now = new Date();
    return [...meetings]
      .filter((meeting) => new Date(meeting.scheduledStart) >= now)
      .sort(
        (a, b) =>
          new Date(a.scheduledStart).getTime() -
          new Date(b.scheduledStart).getTime(),
      );
  }, [meetings]);

  const pastMeetings = useMemo(() => {
    if (!meetings) return [];
    const now = new Date();
    return [...meetings]
      .filter((meeting) => new Date(meeting.scheduledStart) < now)
      .sort(
        (a, b) =>
          new Date(b.scheduledStart).getTime() -
          new Date(a.scheduledStart).getTime(),
      );
  }, [meetings]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleParticipantsChange = (event) => {
    const selected = Array.from(event.target.selectedOptions).map(
      (option) => option.value,
    );
    setForm((prev) => ({ ...prev, participantIds: selected }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title || !form.scheduledStart || !form.scheduledEnd) {
      toast.warning("Please complete the meeting title and schedule");
      return;
    }

    if (new Date(form.scheduledEnd) <= new Date(form.scheduledStart)) {
      toast.warning("End time must be after start time");
      return;
    }

    createMeetingMutation.mutate({
      title: form.title,
      description: form.description,
      scheduledStart: form.scheduledStart,
      scheduledEnd: form.scheduledEnd,
      participants: form.participantIds,
    });
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto bg-gray-50 p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="bg-white rounded-lg shadow p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-3xl font-bold">Meetings</h1>
                  <p className="text-gray-600 mt-1">
                    Schedule a new meeting and review past and upcoming
                    sessions.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Meeting Title
                    </label>
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Team sync, Product review..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Participants
                    </label>
                    <select
                      multiple
                      value={form.participantIds}
                      onChange={handleParticipantsChange}
                      className="mt-1 block w-full min-h-[160px] rounded-lg border border-gray-300 bg-white px-4 py-3 focus:border-blue-500 focus:ring-blue-500"
                    >
                      {isUsersLoading ? (
                        <option>Loading users...</option>
                      ) : users && users.length > 0 ? (
                        users.map((user) => (
                          <option key={user._id} value={user._id}>
                            {user.name} ({user.email})
                          </option>
                        ))
                      ) : (
                        <option disabled>No users available</option>
                      )}
                    </select>
                    <p className="mt-2 text-sm text-gray-500">
                      Hold Ctrl (Cmd on Mac) to select multiple.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-500"
                    rows={3}
                    placeholder="Optional meeting agenda or notes"
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Start Time
                    </label>
                    <input
                      type="datetime-local"
                      name="scheduledStart"
                      value={form.scheduledStart}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      End Time
                    </label>
                    <input
                      type="datetime-local"
                      name="scheduledEnd"
                      value={form.scheduledEnd}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={createMeetingMutation.isLoading}
                    className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {createMeetingMutation.isLoading
                      ? "Scheduling..."
                      : "Schedule Meeting"}
                  </button>
                </div>
              </form>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="bg-white rounded-lg shadow p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">Upcoming Meetings</h2>
                    <p className="text-gray-500 mt-1">
                      Meetings scheduled for the future.
                    </p>
                  </div>
                </div>

                {isMeetingsLoading ? (
                  <p className="text-gray-500">Loading meetings...</p>
                ) : meetingsError ? (
                  <p className="text-red-600">Failed to load meetings.</p>
                ) : upcomingMeetings.length === 0 ? (
                  <p className="text-gray-500">No upcoming meetings.</p>
                ) : (
                  <div className="space-y-4">
                    {upcomingMeetings.map((meeting) => (
                      <div
                        key={meeting._id}
                        className="rounded-3xl border border-gray-200 p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <h3 className="text-lg font-semibold">
                              {meeting.title}
                            </h3>
                            <p className="text-sm text-gray-500">
                              Organized by {meeting.organizer?.name}
                            </p>
                          </div>
                          <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                            {meeting.status}
                          </span>
                        </div>
                        <p className="mt-4 text-gray-700">
                          {meeting.description || "No description provided."}
                        </p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-gray-600">
                          <div>
                            <span className="font-semibold">Starts:</span>{" "}
                            {new Date(meeting.scheduledStart).toLocaleString()}
                          </div>
                          <div>
                            <span className="font-semibold">Ends:</span>{" "}
                            {new Date(meeting.scheduledEnd).toLocaleString()}
                          </div>
                        </div>
                        <div className="mt-4 text-sm text-gray-700">
                          <span className="font-semibold">Participants:</span>{" "}
                          {meeting.participants?.length > 0
                            ? meeting.participants
                                .map((participant) => participant.user?.name)
                                .filter(Boolean)
                                .join(", ")
                            : "None"}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="bg-white rounded-lg shadow p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">Past Meetings</h2>
                    <p className="text-gray-500 mt-1">
                      Completed or previously scheduled meetings.
                    </p>
                  </div>
                </div>

                {isMeetingsLoading ? (
                  <p className="text-gray-500">Loading meetings...</p>
                ) : meetingsError ? (
                  <p className="text-red-600">Failed to load meetings.</p>
                ) : pastMeetings.length === 0 ? (
                  <p className="text-gray-500">No past meetings yet.</p>
                ) : (
                  <div className="space-y-4">
                    {pastMeetings.map((meeting) => (
                      <div
                        key={meeting._id}
                        className="rounded-3xl border border-gray-200 p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <h3 className="text-lg font-semibold">
                              {meeting.title}
                            </h3>
                            <p className="text-sm text-gray-500">
                              Organized by {meeting.organizer?.name}
                            </p>
                          </div>
                          <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            {meeting.status}
                          </span>
                        </div>
                        <p className="mt-4 text-gray-700">
                          {meeting.description || "No description provided."}
                        </p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-gray-600">
                          <div>
                            <span className="font-semibold">Started:</span>{" "}
                            {new Date(meeting.scheduledStart).toLocaleString()}
                          </div>
                          <div>
                            <span className="font-semibold">Ended:</span>{" "}
                            {new Date(meeting.scheduledEnd).toLocaleString()}
                          </div>
                        </div>
                        <div className="mt-4 text-sm text-gray-700">
                          <span className="font-semibold">Participants:</span>{" "}
                          {meeting.participants?.length > 0
                            ? meeting.participants
                                .map((participant) => participant.user?.name)
                                .filter(Boolean)
                                .join(", ")
                            : "None"}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default MeetingsPage;
