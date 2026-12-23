import mongoose from "mongoose";
import { requireEnv } from "./env.js";

export async function connectDB(uri = requireEnv("MONGO_URI")) {
  mongoose.set("bufferCommands", true); // Needed while (re)connecting.
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  // Uniqueness rules depend on these indexes, so build them before serving traffic.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  // From here on, fail at once when disconnected instead of queueing requests for ten seconds.
  mongoose.set("bufferCommands", false);
  console.log("MongoDB connected:", mongoose.connection.name);
}
