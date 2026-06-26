import { Router } from "express";
import { User } from "../models/User";
import { authMiddleware, generateToken, AuthRequest } from "../middlewares/auth";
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

// POST /api/auth/register
router.post("/register", async (req, res: Response) => {
  try {
    const { name, email, password, avatar } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ error: "Name, email, and password are required" });
      return;
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(400).json({ error: "Email already in use" });
      return;
    }
    const user = await User.create({ name, email, password, avatar, isOnline: true });
    const token = generateToken(user._id.toString());
    res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ error: "Registration failed" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const valid = await user.comparePassword(password);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    user.isOnline = true;
    await user.save();
    const token = generateToken(user._id.toString());
    res.json({ token, user: formatUser(user) });
  } catch {
    res.status(500).json({ error: "Login failed" });
  }
});

// POST /api/auth/logout
router.post("/logout", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await User.findByIdAndUpdate(req.userId, { isOnline: false });
    res.json({ message: "Logged out successfully" });
  } catch {
    res.status(500).json({ error: "Logout failed" });
  }
});

// GET /api/auth/me
router.get("/me", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json(formatUser(user));
  } catch {
    res.status(500).json({ error: "Failed to get user" });
  }
});

// PATCH /api/auth/me/profile
router.patch("/me/profile", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, avatar, bio, status } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { ...(name && { name }), ...(avatar !== undefined && { avatar }), ...(bio !== undefined && { bio }), ...(status !== undefined && { status }) },
      { new: true }
    );
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json(formatUser(user));
  } catch {
    res.status(500).json({ error: "Profile update failed" });
  }
});

export default router;
