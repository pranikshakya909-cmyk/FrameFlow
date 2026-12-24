import { AppError } from "../utils/AppError.js";
import { validateChallenge } from "../utils/validator.js";
import { assertImage, deleteUpload, saveImage } from "../utils/files.js";
import { findAllPosts } from "../models/postModel.js";
import {
  createChallenge,
  deleteChallenge,
  findAllChallenges,
  findChallengeById,
  updateChallenge,
} from "../models/challengeModel.js";

function parseId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid challenge id", 400);
  }
  return id;
}

async function getChallengeOr404(id) {
  const challenge = await findChallengeById(id);
  if (!challenge) throw new AppError("Challenge not found", 404);
  return challenge;
}

// Everyone logged in can read challenges.
export async function listChallenges(req, res) {
  const challenges = await findAllChallenges();
  res.json({ challenges });
}

// A challenge together with the frames entered into it.
export async function getChallenge(req, res) {
  const id = parseId(req);
  const challenge = await getChallengeOr404(id);
  const posts = await findAllPosts({ challengeId: id });
  res.json({ challenge, posts });
}

// Admin only below. Multipart fields: title, description, deadline, optional file `cover`.
export async function create(req, res) {
  const { error, value } = validateChallenge(req.body);
  if (error) throw new AppError(error, 400);
  if (req.file) assertImage(req.file);
  const coverUrl = req.file ? await saveImage(req.file, "challenges") : "";
  try {
    const challenge = await createChallenge({ ...value, coverUrl, userId: req.user.id });
    res.status(201).json({ message: "Challenge created", challenge });
  } catch (err) {
    await deleteUpload(coverUrl);
    throw err;
  }
}

export async function update(req, res) {
  const id = parseId(req);
  const existing = await getChallengeOr404(id);
  const { error, value } = validateChallenge(req.body);
  if (error) throw new AppError(error, 400);
  if (req.file) assertImage(req.file);

  let coverUrl = existing.cover_url;
  if (req.file) coverUrl = await saveImage(req.file, "challenges");
  else if (req.body?.removeCover === "true") coverUrl = "";

  const challenge = await updateChallenge(id, { ...value, coverUrl });
  if (coverUrl !== existing.cover_url) await deleteUpload(existing.cover_url);
  res.json({ message: "Challenge updated", challenge });
}

export async function remove(req, res) {
  const id = parseId(req);
  const existing = await getChallengeOr404(id);
  await deleteChallenge(id);
  await deleteUpload(existing.cover_url);
  res.json({ message: "Challenge deleted" });
}
