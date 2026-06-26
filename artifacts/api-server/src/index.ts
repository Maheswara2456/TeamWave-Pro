import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import jwt from "jsonwebtoken";
import app from "./app";
import { connectDB } from "./lib/db";
import { logger } from "./lib/logger";

const rawPort = process.env["PORT"];
if (!rawPort) throw new Error("PORT environment variable is required but was not provided.");
const port = Number(rawPort);
if (Number.isNaN(port) || port <= 0) throw new Error(`Invalid PORT value: "${rawPort}"`);

const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  path: "/api/socket.io",
  cors: { origin: "*", methods: ["GET", "POST"] },
});

const onlineUsers = new Map<string, Set<string>>();
const JWT_SECRET = process.env.JWT_SECRET || "teamwave_secret_key";

io.on("connection", (socket) => {
  const token = socket.handshake.auth?.token as string | undefined;
  let userId: string | null = null;

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
      userId = decoded.userId;
    } catch {
      // Invalid token — allow connection without identity
    }
  }

  if (userId) {
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId)!.add(socket.id);
    io.emit("user:online", { userId });
    logger.info({ userId, socketId: socket.id }, "User connected via socket");
  }

  socket.on("join:channel", (channelId: string) => {
    socket.join(`channel:${channelId}`);
  });

  socket.on("leave:channel", (channelId: string) => {
    socket.leave(`channel:${channelId}`);
  });

  socket.on("typing:start", ({ channelId, name }: { channelId: string; name: string }) => {
    socket.to(`channel:${channelId}`).emit("typing:start", { userId, name, channelId });
  });

  socket.on("typing:stop", ({ channelId }: { channelId: string }) => {
    socket.to(`channel:${channelId}`).emit("typing:stop", { userId, channelId });
  });

  socket.on("message:send", (data: unknown) => {
    const msg = data as { channelId?: string };
    if (msg.channelId) {
      io.to(`channel:${msg.channelId}`).emit("message:new", data);
    }
  });

  socket.on("disconnect", () => {
    if (userId) {
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
          io.emit("user:offline", { userId });
        }
      }
      logger.info({ userId, socketId: socket.id }, "User disconnected");
    }
  });
});

// Attach io to app for use in routes if needed
(app as unknown as Record<string, unknown>).io = io;

async function start() {
  // Start HTTP server immediately so health checks pass
  httpServer.listen(port, () => {
    logger.info({ port }, "Server listening");
  });
  // Connect to MongoDB (non-blocking startup — retries on its own)
  try {
    await connectDB();
  } catch (err) {
    logger.error({ err }, "MongoDB initial connection failed — routes will return 503 until connected");
  }
}

start();
