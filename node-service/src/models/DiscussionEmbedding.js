import mongoose from "mongoose";

const discussionEmbeddingSchema = new mongoose.Schema(
  {
    post_id: { type: Number, required: true, unique: true, index: true },
    text: { type: String, required: true },
    embedding: { type: [Number], default: [] }
  },
  { versionKey: false }
);

export const DiscussionEmbedding = mongoose.model(
  "DiscussionEmbedding",
  discussionEmbeddingSchema,
  "discussion_embeddings"
);
