import mongoose, { Document, Schema } from "mongoose";

interface IAction {
  userId: mongoose.Types.ObjectId;
  userAction: "accept" | "reject";
}

export interface IMedia extends Document {
  url: string;
  action: IAction[];
  createdAt: Date;
}

// Define Action Schema
const ActionSchema = new Schema<IAction>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  userAction: { type: String, enum: ["accept", "reject"], required: true },
});

// Define Media Schema
const MediaSchema = new Schema<IMedia>({
  url: { type: String, required: true },
  action: { type: [ActionSchema], default: [] }, 
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IMedia>("Media", MediaSchema);
