import mongoose, { Document, Schema } from "mongoose";

export interface IMessage extends Document {
  content: string;
  senderId: mongoose.Types.ObjectId;
  channelId?: mongoose.Types.ObjectId;
  recipientId?: mongoose.Types.ObjectId;
  fileUrl?: string;
  fileName?: string;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    content: { type: String, required: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    channelId: { type: Schema.Types.ObjectId, ref: "Channel" },
    recipientId: { type: Schema.Types.ObjectId, ref: "User" },
    fileUrl: { type: String },
    fileName: { type: String },
  },
  { timestamps: true }
);

MessageSchema.index({ channelId: 1, createdAt: -1 });
MessageSchema.index({ senderId: 1, recipientId: 1, createdAt: -1 });

export const Message = mongoose.model<IMessage>("Message", MessageSchema);
