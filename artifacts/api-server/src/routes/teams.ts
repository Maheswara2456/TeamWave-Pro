import { Router } from "express";
import { Team } from "../models/Team";
import { Channel } from "../models/Channel";
import { User } from "../models/User";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import type { Response } from "express";
import mongoose from "mongoose";

const router = Router();

async function formatTeam(team: any, userId?: string) {
  const channelCount = await Channel.countDocuments({ teamId: team._id });
  return {
    id: team._id.toString(),
    name: team.name,
    description: team.description ?? null,
    avatar: team.avatar ?? null,
    ownerId: team.ownerId.toString(),
    inviteCode: team.inviteCode,
    memberCount: team.members?.length ?? 0,
    channelCount,
    createdAt: team.createdAt?.toISOString(),
  };
}

function formatUser(user: any) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatar: user.avatar ?? null,
    bio: user.bio ?? null,
    status: user.status ?? null,
    isOnline: user.isOnline ?? false,
    createdAt: user.createdAt?.toISOString(),
  };
}

// GET /api/teams
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const teams = await Team.find({ "members.userId": new mongoose.Types.ObjectId(req.userId) });
    const formatted = await Promise.all(teams.map((t) => formatTeam(t, req.userId)));
    res.json(formatted);
  } catch {
    res.status(500).json({ error: "Failed to list teams" });
  }
});

// POST /api/teams
router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, avatar } = req.body;
    if (!name) { res.status(400).json({ error: "Team name required" }); return; }
    const team = await Team.create({
      name, description, avatar,
      ownerId: req.userId,
      members: [{ userId: req.userId, role: "owner", joinedAt: new Date() }],
    });
    // Create a default general channel
    await Channel.create({ name: "general", description: "General discussion", teamId: team._id });
    res.status(201).json(await formatTeam(team));
  } catch {
    res.status(500).json({ error: "Failed to create team" });
  }
});

// POST /api/teams/join-by-code
router.post("/join-by-code", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { inviteCode } = req.body;
    if (!inviteCode) { res.status(400).json({ error: "Invite code required" }); return; }
    const team = await Team.findOne({ inviteCode: inviteCode.toString().toUpperCase() });
    if (!team) { res.status(404).json({ error: "No team found with that invite code" }); return; }
    const alreadyMember = team.members.some((m) => m.userId.toString() === req.userId);
    if (!alreadyMember) {
      team.members.push({ userId: new mongoose.Types.ObjectId(req.userId), role: "member", joinedAt: new Date() });
      await team.save();
    }
    res.json(await formatTeam(team));
  } catch {
    res.status(500).json({ error: "Failed to join team" });
  }
});

// GET /api/teams/:teamId
router.get("/:teamId", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const team = await Team.findById(req.params.teamId);
    if (!team) { res.status(404).json({ error: "Team not found" }); return; }
    res.json(await formatTeam(team));
  } catch {
    res.status(500).json({ error: "Failed to get team" });
  }
});

// PATCH /api/teams/:teamId
router.patch("/:teamId", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const team = await Team.findById(req.params.teamId);
    if (!team) { res.status(404).json({ error: "Team not found" }); return; }
    const member = team.members.find((m) => m.userId.toString() === req.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      res.status(403).json({ error: "Insufficient permissions" }); return;
    }
    const { name, description, avatar } = req.body;
    if (name) team.name = name;
    if (description !== undefined) team.description = description;
    if (avatar !== undefined) team.avatar = avatar;
    await team.save();
    res.json(await formatTeam(team));
  } catch {
    res.status(500).json({ error: "Failed to update team" });
  }
});

// DELETE /api/teams/:teamId
router.delete("/:teamId", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const team = await Team.findById(req.params.teamId);
    if (!team) { res.status(404).json({ error: "Team not found" }); return; }
    if (team.ownerId.toString() !== req.userId) {
      res.status(403).json({ error: "Only the owner can delete a team" }); return;
    }
    await Channel.deleteMany({ teamId: team._id });
    await team.deleteOne();
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete team" });
  }
});

// POST /api/teams/:teamId/join
router.post("/:teamId/join", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { inviteCode } = req.body;
    const team = await Team.findById(req.params.teamId);
    if (!team) { res.status(404).json({ error: "Team not found" }); return; }
    if (team.inviteCode !== inviteCode) { res.status(400).json({ error: "Invalid invite code" }); return; }
    const alreadyMember = team.members.some((m) => m.userId.toString() === req.userId);
    if (!alreadyMember) {
      team.members.push({ userId: new mongoose.Types.ObjectId(req.userId), role: "member", joinedAt: new Date() });
      await team.save();
    }
    res.json(await formatTeam(team));
  } catch {
    res.status(500).json({ error: "Failed to join team" });
  }
});

// GET /api/teams/:teamId/members
router.get("/:teamId/members", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const team = await Team.findById(req.params.teamId).populate("members.userId");
    if (!team) { res.status(404).json({ error: "Team not found" }); return; }
    const members = team.members.map((m: any) => ({
      userId: m.userId._id?.toString() ?? m.userId.toString(),
      user: m.userId._id ? formatUser(m.userId) : undefined,
      role: m.role,
      joinedAt: m.joinedAt?.toISOString(),
    }));
    res.json(members);
  } catch {
    res.status(500).json({ error: "Failed to list members" });
  }
});

export default router;
