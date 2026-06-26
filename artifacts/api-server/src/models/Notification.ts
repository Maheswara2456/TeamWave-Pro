import mongoose, { Document, Schema } from "mongoose";

export interface INotification extends Document {
  type: "message" | "meeting" | "team_invite" | "mention";
  message: string;
  userId: mongoose.Types.ObjectId;
  isRead: boolean;
  referenceId?: string;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    type: { type: String, enum: ["message", "meeting", "team_invite", "mention"], required: true },
    message: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isRead: { type: Boolean, default: false },
    referenceId: { type: String },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>("Notification", NotificationSchema);
