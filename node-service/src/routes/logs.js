import express from "express";
import { ActivityLog } from "../models/ActivityLog.js";

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const { user_id, username, action, details } = req.body;
    if (!user_id || !username || !action || !details) {
      return res.status(400).json({ message: "user_id, username, action, and details are required" });
    }
    const log = await ActivityLog.create({ user_id, username, action, details });
    return res.status(201).json(log);
  } catch (error) {
    next(error);
  }
});

router.get("/", async (_req, res, next) => {
  try {
    const logs = await ActivityLog.find().sort({ timestamp: -1 }).limit(100);
    return res.json(logs);
  } catch (error) {
    next(error);
  }
});

export default router;
