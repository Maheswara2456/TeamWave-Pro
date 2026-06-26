import { Router } from "express";
import { Meeting } from "../models/Meeting";
import { Notification } from "../models/Notification";
import { Team } from "../models/Team";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import type { Response } from "express";
import mongoose from "mongoose";

const router = Router();

function formatUser(u: any) {
  if (!u || !u._id) return undefined;
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    avatar: u.avatar ?? null,
    bio: u.bio ?? null,
    status: u.status ?? null,
    isOnline: u.isOnline ?? false,
    createdAt: u.createdAt?.toISOString(),
  };
}

function formatMeeting(meeting: any) {
  return {
    id: meeting._id.toString(),
    title: meeting.title,
    hostId: meeting.hostId?._id?.toString() ?? meeting.hostId?.toString() ?? "",
    host: formatUser(meeting.hostId),
    teamId: meeting.teamId?.toString() ?? null,
    roomId: meeting.roomId,
    meetingLink: meeting.meetingLink ?? "",
    status: meeting.status,
    scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
    participants: (meeting.participants || []).map((p: any) => formatUser(p)).filter(Boolean),
    createdAt: meeting.createdAt?.toISOString(),
  };
}

// GET /api/meetings
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { teamId } = req.query;
    const filter: Record<string, unknown> = {};
    if (teamId) {
      filter.teamId = teamId as string;
    } else {
      filter.$or = [
        { hostId: new mongoose.Types.ObjectId(req.userId) },
        { participants: new mongoose.Types.ObjectId(req.userId) },
      ];
    }
    const meetings = await Meeting.find(filter)
      .populate("hostId")
      .populate("participants")
      .sort({ createdAt: -1 });
    res.json(meetings.map(formatMeeting));
  } catch {
    res.status(500).json({ error: "Failed to list meetings" });
  }
});

// POST /api/meetings
router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { title, teamId, scheduledAt } = req.body;
    if (!title) { res.status(400).json({ error: "Title required" }); return; }
    const meeting = new Meeting({
      title,
      teamId: teamId || undefined,
      scheduledAt: scheduledAt || undefined,
      hostId: req.userId,
      status: "scheduled",
      participants: [new mongoose.Types.ObjectId(req.userId)],
    });
    const domains = process.env.REPLIT_DOMAINS ?? "";
    const baseUrl = domains.split(",")[0]?.trim() || "localhost";
    meeting.meetingLink = `https://${baseUrl}/meetings/${meeting._id}`;
    await meeting.save();

    if (teamId) {
      const team = await Team.findById(teamId);
      if (team) {
        const notifications = team.members
          .filter((m) => m.userId.toString() !== req.userId)
          .map((m) => ({
            type: "meeting" as const,
            message: `New meeting: ${title}`,
            userId: m.userId,
            referenceId: meeting._id.toString(),
          }));
        if (notifications.length) await Notification.insertMany(notifications);
      }
    }

    const populated = await Meeting.findById(meeting._id)
      .populate("hostId")
      .populate("participants");
    res.status(201).json(formatMeeting(populated));
  } catch {
    res.status(500).json({ error: "Failed to create meeting" });
  }
});

// GET /api/meetings/:meetingId
router.get("/:meetingId", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const meeting = await Meeting.findById(req.params.meetingId)
      .populate("hostId")
      .populate("participants");
    if (!meeting) { res.status(404).json({ error: "Meeting not found" }); return; }
    res.json(formatMeeting(meeting));
  } catch {
    res.status(500).json({ error: "Failed to get meeting" });
  }
});

// DELETE /api/meetings/:meetingId
router.delete("/:meetingId", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const meeting = await Meeting.findById(req.params.meetingId);
    if (!meeting) { res.status(404).json({ error: "Meeting not found" }); return; }
    if (meeting.hostId.toString() !== req.userId) {
      res.status(403).json({ error: "Only the host can delete a meeting" }); return;
    }
    await meeting.deleteOne();
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete meeting" });
  }
});

// POST /api/meetings/:meetingId/join
router.post("/:meetingId/join", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const meeting = await Meeting.findById(req.params.meetingId);
    if (!meeting) { res.status(404).json({ error: "Meeting not found" }); return; }
    const alreadyIn = meeting.participants.some((p) => p.toString() === req.userId);
    if (!alreadyIn) {
      meeting.participants.push(new mongoose.Types.ObjectId(req.userId));
      if (meeting.status === "scheduled") meeting.status = "active";
      await meeting.save();
    }
    const populated = await Meeting.findById(meeting._id)
      .populate("hostId")
      .populate("participants");
    res.json(formatMeeting(populated));
  } catch {
    res.status(500).json({ error: "Failed to join meeting" });
  }
});

export default router;
