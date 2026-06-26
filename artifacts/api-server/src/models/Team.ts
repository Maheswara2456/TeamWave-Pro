import mongoose, { Document, Schema } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export interface ITeamMember {
  userId: mongoose.Types.ObjectId;
  role: "owner" | "admin" | "member";
  joinedAt: Date;
}

export interface ITeam extends Document {
  name: string;
  description?: string;
  avatar?: string;
  ownerId: mongoose.Types.ObjectId;
  members: ITeamMember[];
  inviteCode: string;
  createdAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String, enum: ["owner", "admin", "member"], default: "member" },
  joinedAt: { type: Date, default: Date.now },
});

const TeamSchema = new Schema<ITeam>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String },
    avatar: { type: String },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: [TeamMemberSchema],
    inviteCode: { type: String, unique: true, default: () => uuidv4().slice(0, 8).toUpperCase() },
  },
  { timestamps: true }
);

export const Team = mongoose.model<ITeam>("Team", TeamSchema);
