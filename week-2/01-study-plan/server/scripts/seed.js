/** Adds the assignment's React goal to an existing account: npm run seed -- you@example.com */
import { connectDB } from "@course/shared/mongo";
import mongoose from "mongoose";
import StudyGoal from "../models/StudyGoal.js";
import { User } from "../models/User.js";

export const reactGoal = (now = new Date()) => ({
  subject: "React", topics: ["Hooks", "Routing", "Redux"], hoursPerDay: 1.5, proficiency: "Beginner",
  deadline: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 4)),
});

if (process.argv[1] === import.meta.filename) {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Usage: npm run seed -- <email of an existing StudyPilot account>");
  await connectDB();
  const user = await User.findOne({ email });
  if (user) await StudyGoal.create({ ...reactGoal(), owner: user._id });
  console.log(user ? "Added the React goal." : "No such account. Sign up in the app first.");
  await mongoose.disconnect();
}
