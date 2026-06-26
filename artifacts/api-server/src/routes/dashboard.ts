import { Router } from "express";
import { Team } from "../models/Team";
import { Message } from "../models/Message";
import { Meeting } from "../models/Meeting";
import { Notification } from "../models/Notification";
import { User } from "../models/User";
import { Channel } from "../models/Channel";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import type { Response } from "express";
import mongoose from "mongoose";

const router = Router();

// GET /api/dashboard/summary
router.get("/summary", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);
    const [teamCount, messageCount, meetingCount, notificationCount, onlineCount, activeMeetings] = await Promise.all([
      Team.countDocuments({ "members.userId": userId }),
      Message.countDocuments({ senderId: userId }),
      Meeting.countDocuments({ $or: [{ hostId: userId }, { participants: userId }] }),
      Notification.countDocuments({ userId, isRead: false }),
      User.countDocuments({ isOnline: true }),
      Meeting.countDocuments({ status: "active" }),
    ]);
    res.json({ teamCount, messageCount, meetingCount, notificationCount, onlineCount, activeMeetings });
  } catch {
    res.status(500).json({ error: "Failed to get dashboard summary" });
  }
});

// GET /api/dashboard/recent-activity
router.get("/recent-activity", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);
    // Get recent messages, meetings, teams joined
    const [recentMessages, recentMeetings, recentTeams] = await Promise.all([
      Message.find({ senderId: userId }).populate("senderId").sort({ createdAt: -1 }).limit(5),
      Meeting.find({ $or: [{ hostId: userId }, { participants: userId }] }).populate("hostId").sort({ createdAt: -1 }).limit(3),
      Team.find({ "members.userId": userId }).sort({ createdAt: -1 }).limit(3),
    ]);

    const formatUser = (u: any) => u ? {
      id: u._id.toString(), name: u.name, email: u.email,
      avatar: u.avatar ?? null, bio: u.bio ?? null, status: u.status ?? null,
      isOnline: u.isOnline ?? false, createdAt: u.createdAt?.toISOString(),
    } : undefined;

    const activities: any[] = [];

    for (const msg of recentMessages) {
      activities.push({
        id: msg._id.toString(),
        type: "message",
        description: `Sent a message: "${(msg.content || "").slice(0, 60)}${msg.content?.length > 60 ? "..." : ""}"`,
        actor: formatUser(msg.senderId),
        referenceId: msg.channelId?.toString() ?? null,
        createdAt: msg.createdAt?.toISOString(),
      });
    }
    for (const meet of recentMeetings) {
      activities.push({
        id: meet._id.toString(),
        type: "meeting",
        description: `Meeting: ${meet.title}`,
        actor: formatUser(meet.hostId),
        referenceId: meet._id.toString(),
        createdAt: meet.createdAt?.toISOString(),
      });
    }
    for (const team of recentTeams) {
      activities.push({
        id: team._id.toString(),
        type: "team",
        description: `Member of team: ${team.name}`,
        actor: undefined,
        referenceId: team._id.toString(),
        createdAt: team.createdAt?.toISOString(),
      });
    }

    activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(activities.slice(0, 10));
  } catch {
    res.status(500).json({ error: "Failed to get recent activity" });
  }
});

export default router;
