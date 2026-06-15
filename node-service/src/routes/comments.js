import express from "express";
import { Comment } from "../models/Comment.js";
import { ActivityLog } from "../models/ActivityLog.js";
import { buildCommentTree } from "../services/commentTree.js";

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const { post_id, user_id, username, content, parent_id = null } = req.body;
    if (!post_id || !user_id || !username || !content) {
      return res.status(400).json({ message: "post_id, user_id, username, and content are required" });
    }
    const comment = await Comment.create({ post_id, user_id, username, content, parent_id });
    await ActivityLog.create({
      user_id,
      username,
      action: parent_id ? "CREATE_REPLY" : "CREATE_COMMENT",
      details: `Commented on post ${post_id}`
    });
    return res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
});

router.get("/:postId", async (req, res, next) => {
  try {
    const comments = await Comment.find({ post_id: Number(req.params.postId) }).sort({ created_at: 1 });
    return res.json(buildCommentTree(comments));
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const { content } = req.body;
    if (content == null || content.trim() === "") {
      return res.status(400).json({ message: "Content is required to update a comment" });
    }
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }
    comment.content = content;
    await comment.save();
    await ActivityLog.create({
      user_id: comment.user_id,
      username: comment.username,
      action: "UPDATE_COMMENT",
      details: `Updated comment ${comment._id} on post ${comment.post_id}`
    });
    return res.json(comment);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }
    await Comment.deleteOne({ _id: req.params.id });
    await ActivityLog.create({
      user_id: comment.user_id,
      username: comment.username,
      action: "DELETE_COMMENT",
      details: `Deleted comment ${comment._id} on post ${comment.post_id}`
    });
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
