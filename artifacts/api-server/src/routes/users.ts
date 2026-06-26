import { Router } from "express";
import { User } from "../models/User";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import type { Response } from "express";

const router = Router();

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

// GET /api/users
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { search } = req.query;
    const filter: any = search
      ? { $or: [{ name: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }] }
      : {};
    const users = await User.find(filter).limit(50).sort({ name: 1 });
    res.json(users.map(formatUser));
  } catch {
    res.status(500).json({ error: "Failed to list users" });
  }
});

// GET /api/users/:userId
router.get("/:userId", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json(formatUser(user));
  } catch {
    res.status(500).json({ error: "Failed to get user" });
  }
});

export default router;
