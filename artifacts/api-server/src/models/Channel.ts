import mongoose, { Document, Schema } from "mongoose";

export interface IChannel extends Document {
  name: string;
  description?: string;
  teamId: mongoose.Types.ObjectId;
  isPrivate: boolean;
  lastMessageAt?: Date;
  createdAt: Date;
}

const ChannelSchema = new Schema<IChannel>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String },
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    isPrivate: { type: Boolean, default: false },
    lastMessageAt: { type: Date },
  },
  { timestamps: true }
);

export const Channel = mongoose.model<IChannel>("Channel", ChannelSchema);
