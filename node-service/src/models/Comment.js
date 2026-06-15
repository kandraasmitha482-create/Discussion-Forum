import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    post_id: { type: Number, required: true, index: true },
    user_id: { type: Number, required: true },
    username: { type: String, required: true },
    content: { type: String, required: true },
    parent_id: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
    created_at: { type: Date, default: Date.now }
  },
  { versionKey: false }
);

export const Comment = mongoose.model("Comment", commentSchema, "comments");
