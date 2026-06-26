import { Router } from "express";
import { Channel } from "../models/Channel";
import { Team } from "../models/Team";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import type { Response } from "express";

const router = Router({ mergeParams: true });

function formatChannel(channel: any) {
  return {
    id: channel._id.toString(),
    name: channel.name,
    description: channel.description ?? null,
    teamId: channel.teamId.toString(),
    isPrivate: channel.isPrivate ?? false,
    createdAt: channel.createdAt?.toISOString(),
    lastMessageAt: channel.lastMessageAt?.toISOString() ?? null,
  };
}

// GET /api/teams/:teamId/channels
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { teamId } = req.params as { teamId: string };
    const channels = await Channel.find({ teamId }).sort({ name: 1 });
    res.json(channels.map(formatChannel));
  } catch {
    res.status(500).json({ error: "Failed to list channels" });
  }
});

// POST /api/teams/:teamId/channels
router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { teamId } = req.params as { teamId: string };
    const team = await Team.findById(teamId);
    if (!team) { res.status(404).json({ error: "Team not found" }); return; }
    const isMember = team.members.some((m) => m.userId.toString() === req.userId);
    if (!isMember) { res.status(403).json({ error: "Not a team member" }); return; }
    const { name, description, isPrivate } = req.body;
    if (!name) { res.status(400).json({ error: "Channel name required" }); return; }
    const channel = await Channel.create({ name, description, teamId, isPrivate: isPrivate ?? false });
    res.status(201).json(formatChannel(channel));
  } catch {
    res.status(500).json({ error: "Failed to create channel" });
  }
});

// DELETE /api/teams/:teamId/channels/:channelId
router.delete("/:channelId", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { teamId } = req.params as { teamId: string; channelId: string };
    const team = await Team.findById(teamId);
    if (!team) { res.status(404).json({ error: "Team not found" }); return; }
    const member = team.members.find((m) => m.userId.toString() === req.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      res.status(403).json({ error: "Insufficient permissions" }); return;
    }
    const { channelId } = req.params as { channelId: string };
    await Channel.findByIdAndDelete(channelId);
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete channel" });
  }
});

export default router;
