import { HttpError } from "@course/shared/errors";
import { requireObjectId, requireOneOf, requireText } from "@course/shared/validate";
import InterviewProfile, { LEVELS } from "../models/InterviewProfile.js";

export async function createProfile(req, res) {
  const { role, experienceLevel, topics } = req.body ?? {};
  if (!Array.isArray(topics) || !topics.length || topics.length > 20) {
    throw new HttpError(400, "topics must be an array of 1 to 20 strings");
  }
  const profile = await InterviewProfile.create({
    role: requireText(role, "role", 100),
    experienceLevel: requireOneOf(experienceLevel, "experienceLevel", LEVELS),
    topics: topics.map((topic, i) => requireText(topic, `topics[${i}]`, 100)),
  });
  res.status(201).json(profile);
}

export async function listProfiles(req, res) {
  res.json(await InterviewProfile.find().sort({ createdAt: -1 }).lean());
}

export async function findProfile(id) {
  const profile = await InterviewProfile.findById(requireObjectId(id, "profileId")).lean();
  if (!profile) throw new HttpError(404, "Profile not found");
  return profile;
}
