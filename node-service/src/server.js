import dotenv from "dotenv";
import { createApp } from "./app.js";
import { connectMongo } from "./services/mongo.js";

dotenv.config();

const port = process.env.PORT || 8082;
await connectMongo(process.env.MONGO_URI || "mongodb://localhost:27017/forumdb");

createApp().listen(port, () => {
  console.log(`NoSQL service listening on ${port}`);
});
