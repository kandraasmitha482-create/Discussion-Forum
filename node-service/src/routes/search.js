import express from "express";
import { DiscussionEmbedding } from "../models/DiscussionEmbedding.js";
import { ActivityLog } from "../models/ActivityLog.js";
import { cosineSimilarity, embedText } from "../services/embeddingService.js";

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    if (req.baseUrl === "/embeddings") {
      return indexDiscussion(req, res);
    }
    const { query } = req.body;
    if (!query) return res.status(400).json({ message: "query is required" });

    const queryEmbedding = await embedText(query);
    const docs = await DiscussionEmbedding.find();
    const ranked = [];
    for (const doc of docs) {
      if (!doc.embedding.length) {
        doc.embedding = await embedText(doc.text);
        await doc.save();
      }
      ranked.push({
        post_id: doc.post_id,
        text: doc.text,
        score: Number(cosineSimilarity(queryEmbedding, doc.embedding).toFixed(4))
      });
    }
    ranked.sort((a, b) => b.score - a.score);
    await ActivityLog.create({
      user_id: 0,
      username: "system",
      action: "SEMANTIC_SEARCH",
      details: `Query: ${query}`
    });
    return res.json(ranked.slice(0, 10));
  } catch (error) {
    next(error);
  }
});

async function indexDiscussion(req, res) {
  const { post_id, title, content } = req.body;
  if (!post_id || !title || !content) {
    return res.status(400).json({ message: "post_id, title, and content are required" });
  }
  const text = `${title} ${content}`;
  const embedding = await embedText(text);
  const doc = await DiscussionEmbedding.findOneAndUpdate(
    { post_id },
    { post_id, text, embedding },
    { new: true, upsert: true }
  );
  return res.status(201).json(doc);
}

export default router;
