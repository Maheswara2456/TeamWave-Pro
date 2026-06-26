import mongoose, { Document, Schema } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export interface IMeeting extends Document {
  title: string;
  hostId: mongoose.Types.ObjectId;
  teamId?: mongoose.Types.ObjectId;
  roomId: string;
  meetingLink: string;
  status: "scheduled" | "active" | "ended";
  scheduledAt?: Date;
  participants: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const MeetingSchema = new Schema<IMeeting>(
  {
    title: { type: String, required: true, trim: true },
    hostId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    teamId: { type: Schema.Types.ObjectId, ref: "Team" },
    roomId: { type: String, unique: true, default: () => uuidv4() },
    meetingLink: { type: String },
    status: { type: String, enum: ["scheduled", "active", "ended"], default: "scheduled" },
    scheduledAt: { type: Date },
    participants: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export const Meeting = mongoose.model<IMeeting>("Meeting", MeetingSchema);
