const express = require("express");
const {
  createTeam,
  getAllTeams,
  getTeam,
  addMember,
  removeMember,
  updateMemberRole,
  updateTeam,
} = require("../controllers/teamController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth, createTeam);
router.get("/", auth, getAllTeams);
router.get("/:id", auth, getTeam);
router.post("/:id/members", auth, addMember);
router.delete("/:id/members/:userId", auth, removeMember);
router.put("/:id/members/:userId", auth, updateMemberRole);
router.put("/:id", auth, updateTeam);

module.exports = router;
