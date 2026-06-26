import { Router } from "express";
import { Message } from "../models/Message";
import { Channel } from "../models/Channel";
import { Notification } from "../models/Notification";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import type { Response } from "express";
import mongoose from "mongoose";

const router = Router();

function formatMessage(msg: any) {
  return {
    id: msg._id.toString(),
    content: msg.content,
    senderId: msg.senderId._id?.toString() ?? msg.senderId.toString(),
    sender: msg.senderId._id ? {
      id: msg.senderId._id.toString(),
      name: msg.senderId.name,
      email: msg.senderId.email,
      avatar: msg.senderId.avatar ?? null,
      bio: msg.senderId.bio ?? null,
      status: msg.senderId.status ?? null,
      isOnline: msg.senderId.isOnline ?? false,
      createdAt: msg.senderId.createdAt?.toISOString(),
    } : undefined,
    channelId: msg.channelId?.toString() ?? null,
    recipientId: msg.recipientId?.toString() ?? null,
    fileUrl: msg.fileUrl ?? null,
    fileName: msg.fileName ?? null,
    createdAt: msg.createdAt?.toISOString(),
  };
}

// GET /api/messages
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { channelId, recipientId, limit = 50, before } = req.query;
    const filter: any = {};
    if (channelId) filter.channelId = channelId;
    if (recipientId) {
      filter.$or = [
        { senderId: req.userId, recipientId },
        { senderId: recipientId, recipientId: req.userId },
      ];
    }
    if (before) filter.createdAt = { $lt: new Date(before as string) };
    const messages = await Message.find(filter)
      .populate("senderId")
      .sort({ createdAt: -1 })
      .limit(Number(limit));
    res.json(messages.reverse().map(formatMessage));
  } catch {
    res.status(500).json({ error: "Failed to list messages" });
  }
});

// POST /api/messages
router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { content, channelId, recipientId, fileUrl, fileName } = req.body;
    if (!content) { res.status(400).json({ error: "Content required" }); return; }
    const msg = await Message.create({
      content, senderId: req.userId, channelId, recipientId, fileUrl, fileName,
    });
    if (channelId) {
      await Channel.findByIdAndUpdate(channelId, { lastMessageAt: new Date() });
    }
    if (recipientId) {
      await Notification.create({
        type: "message",
        message: `You have a new direct message`,
        userId: recipientId,
        referenceId: msg._id.toString(),
      });
    }
    const populated = await msg.populate("senderId");
    res.status(201).json(formatMessage(populated));
  } catch {
    res.status(500).json({ error: "Failed to send message" });
  }
});

// DELETE /api/messages/:messageId
router.delete("/:messageId", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const msg = await Message.findById(req.params.messageId);
    if (!msg) { res.status(404).json({ error: "Message not found" }); return; }
    if (msg.senderId.toString() !== req.userId) {
      res.status(403).json({ error: "Cannot delete another user's message" }); return;
    }
    await msg.deleteOne();
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete message" });
  }
});

export default router;
