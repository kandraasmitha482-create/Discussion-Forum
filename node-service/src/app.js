import cors from "cors";
import express from "express";
import morgan from "morgan";
import commentsRouter from "./routes/comments.js";
import logsRouter from "./routes/logs.js";
import searchRouter from "./routes/search.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("dev"));

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/comments", commentsRouter);
  app.use("/logs", logsRouter);
  app.use("/search", searchRouter);
  app.use("/embeddings", searchRouter);
  app.use(errorHandler);
  return app;
}
