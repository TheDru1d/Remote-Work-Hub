const Team = require("../models/Team");
const User = require("../models/User");

// @desc    Create a new team
// @route   POST /api/teams
exports.createTeam = async (req, res) => {
  try {
    const { name, description, avatar } = req.body;
    const owner = req.userId;

    const team = new Team({
      name,
      description,
      avatar,
      owner,
      members: [{ user: owner, role: "owner" }],
    });
    await team.save();

    const user = await User.findById(owner);
    if (
      user &&
      !user.teams.find((teamId) => teamId.toString() === team._id.toString())
    ) {
      user.teams.push(team._id);
      await user.save();
    }

    const populatedTeam = await Team.findById(team._id)
      .populate("owner", "name email")
      .populate("members.user", "name email role");

    res.status(201).json(populatedTeam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all teams
// @route   GET /api/teams
exports.getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate("owner", "name email")
      .populate("members.user", "name email role");
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get team by id
// @route   GET /api/teams/:id
exports.getTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate("owner", "name email")
      .populate("members.user", "name email status");
    if (!team) return res.status(404).json({ message: "Team not found" });
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add member to team
// @route   POST /api/teams/:id/members
exports.addMember = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    // ensure user exists
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // check already member
    const exists = team.members.find(
      (m) => m.user.toString() === userId.toString(),
    );
    if (exists)
      return res
        .status(400)
        .json({ message: "User already a member of the team" });

    team.members.push({ user: userId, role: role || "member" });
    await team.save();

    // add team to user's teams array if not present
    if (!user.teams.find((t) => t.toString() === team._id.toString())) {
      user.teams.push(team._id);
      await user.save();
    }

    const populated = await Team.findById(team._id).populate(
      "members.user",
      "name email status",
    );
    res.status(200).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove member from team
// @route   DELETE /api/teams/:id/members/:userId
exports.removeMember = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const team = await Team.findById(id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    team.members = team.members.filter(
      (m) => m.user.toString() !== userId.toString(),
    );
    await team.save();

    // remove team from user's teams
    const user = await User.findById(userId);
    if (user) {
      user.teams = user.teams.filter((t) => t.toString() !== id.toString());
      await user.save();
    }

    res.json({ message: "Member removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update member role
// @route   PUT /api/teams/:id/members/:userId
exports.updateMemberRole = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const { role } = req.body;
    const team = await Team.findById(id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    const member = team.members.find(
      (m) => m.user.toString() === userId.toString(),
    );
    if (!member) return res.status(404).json({ message: "Member not found" });

    member.role = role || member.role;
    await team.save();

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update team details
// @route   PUT /api/teams/:id
exports.updateTeam = async (req, res) => {
  try {
    const { name, description, avatar } = req.body;
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    team.name = name || team.name;
    team.description = description || team.description;
    if (avatar !== undefined) team.avatar = avatar;
    team.updatedAt = Date.now();

    await team.save();

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
