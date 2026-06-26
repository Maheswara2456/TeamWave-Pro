import { Router } from "express";
import { Notification } from "../models/Notification";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import type { Response } from "express";

const router = Router();

function formatNotification(n: any) {
  return {
    id: n._id.toString(),
    type: n.type,
    message: n.message,
    userId: n.userId.toString(),
    isRead: n.isRead,
    referenceId: n.referenceId ?? null,
    createdAt: n.createdAt?.toISOString(),
  };
}

// GET /api/notifications
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const notifications = await Notification.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(50);
    res.json(notifications.map(formatNotification));
  } catch {
    res.status(500).json({ error: "Failed to list notifications" });
  }
});

// PATCH /api/notifications/:notificationId/read
router.patch("/:notificationId/read", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const n = await Notification.findOneAndUpdate(
      { _id: req.params.notificationId, userId: req.userId },
      { isRead: true },
      { new: true }
    );
    if (!n) { res.status(404).json({ error: "Notification not found" }); return; }
    res.json(formatNotification(n));
  } catch {
    res.status(500).json({ error: "Failed to mark notification read" });
  }
});

// PATCH /api/notifications/read-all
router.patch("/read-all", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await Notification.updateMany({ userId: req.userId, isRead: false }, { isRead: true });
    res.json({ message: "All notifications marked as read" });
  } catch {
    res.status(500).json({ error: "Failed to mark all read" });
  }
});

export default router;
