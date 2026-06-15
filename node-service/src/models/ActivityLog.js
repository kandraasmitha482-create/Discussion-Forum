import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    user_id: { type: Number, required: true, index: true },
    username: { type: String, required: true },
    action: { type: String, required: true, index: true },
    details: { type: String, required: true },
    timestamp: { type: Date, default: Date.now, index: true }
  },
  { versionKey: false }
);

export const ActivityLog = mongoose.model("ActivityLog", activityLogSchema, "activity_logs");
