import { AppError } from "../utils/AppError.js";
import { validatePost } from "../utils/validator.js";
import { assertMedia, deleteUpload, saveMedia } from "../utils/files.js";
import { VISIBILITIES } from "../utils/validator.js";
import { findProjectById } from "../models/projectModel.js";
import { logActivity, notify } from "../models/notificationModel.js";
import { ROLES } from "../middleware/roleMiddleware.js";
import { findChallengeById } from "../models/challengeModel.js";
import {
  addView,
  canView,
  setVisibility,
  createPost,
  deletePost,
  findAllPosts,
  findPostById,
  updatePost,
} from "../models/postModel.js";

function parseId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid post id", 400);
  }
  return id;
}

async function getPostOr404(id) {
  const post = await findPostById(id);
  if (!post) {
    throw new AppError("Post not found", 404);
  }
  return post;
}

// A frame can only be attached to one of your own projects (admins: any).
async function assertProjectUsable(projectId, user) {
  if (!projectId) return;
  const project = await findProjectById(projectId);
  if (!project) throw new AppError("Project not found", 400);
  if (project.owner_id !== user.id && user.role !== ROLES.ADMIN) {
    throw new AppError("You can only add frames to your own projects", 403);
  }
}

async function assertChallengeExists(challengeId) {
  if (challengeId && !(await findChallengeById(challengeId))) {
    throw new AppError("Challenge not found", 400);
  }
}

// RBAC rules for frames:
//   read   - every logged-in user
//   create - every logged-in user
//   update - the owner, or a teacher / admin
//   delete - the owner, or an admin
function canUpdate(user, post) {
  return post.user_id === user.id || [ROLES.TEACHER, ROLES.ADMIN].includes(user.role);
}
function canDelete(user, post) {
  return post.user_id === user.id || user.role === ROLES.ADMIN;
}

// GET /api/posts?challengeId=3&userId=5
export async function listPosts(req, res) {
  const challengeId = Number(req.query.challengeId) || undefined;
  const userId = Number(req.query.userId) || undefined;
  const projectId = Number(req.query.projectId) || undefined;
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 60) : "";
  const tag = typeof req.query.tag === "string" ? req.query.tag.trim().toLowerCase().slice(0, 20) : "";
  const posts = await findAllPosts({ challengeId, userId, projectId, q, tag, viewer: req.user });
  res.json({ posts });
}

export async function getPost(req, res) {
  const post = await getPostOr404(parseId(req));
  // Private work looks like it does not exist to other people.
  if (!canView(req.user, post)) throw new AppError("Post not found", 404);
  if (post.user_id !== req.user.id) {
    await addView(post.id);
    post.views += 1;
  }
  res.json({ post });
}

// POST /api/posts (multipart/form-data): title, caption, category, challengeId, image (file, required)
export async function create(req, res) {
  const { error, value } = validatePost(req.body);
  if (error) throw new AppError(error, 400);
  if (!req.file) throw new AppError("Please choose an image or a video to upload", 400);
  assertMedia(req.file);
  await assertChallengeExists(value.challengeId);
  await assertProjectUsable(value.projectId, req.user);

  const { url: imageUrl, mediaType } = await saveMedia(req.file, "frames");
  try {
    const post = await createPost({ ...value, imageUrl, mediaType, userId: req.user.id });
    await logActivity(req.user.id, `uploaded ${mediaType} "${post.title}"`, post.project_id);
    res.status(201).json({ message: "Post created", post });
  } catch (err) {
    await deleteUpload(imageUrl);
    throw err;
  }
}

// PUT /api/posts/:id  Same fields. The image is optional here: without it the old image stays.
export async function update(req, res) {
  const id = parseId(req);
  const existing = await getPostOr404(id);
  if (!canUpdate(req.user, existing)) {
    throw new AppError("You can only edit your own posts", 403);
  }
  const { error, value } = validatePost(req.body);
  if (error) throw new AppError(error, 400);
  if (req.file) assertMedia(req.file);
  await assertChallengeExists(value.challengeId);
  await assertProjectUsable(value.projectId, req.user);

  let imageUrl = existing.image_url;
  let mediaType = existing.media_type;
  if (req.file) ({ url: imageUrl, mediaType } = await saveMedia(req.file, "frames"));
  const post = await updatePost(id, { ...value, imageUrl, mediaType });
  await logActivity(req.user.id, `edited "${post.title}"`, post.project_id);
  if (req.file) await deleteUpload(existing.image_url);
  res.json({ message: "Post updated", post });
}

export async function remove(req, res) {
  const id = parseId(req);
  const existing = await getPostOr404(id);
  if (!canDelete(req.user, existing)) {
    throw new AppError("You can only delete your own posts", 403);
  }
  await deletePost(id);
  await deleteUpload(existing.image_url);
  await logActivity(req.user.id, `deleted "${existing.title}"`, existing.project_id);
  res.json({ message: "Post deleted" });
}

// PATCH /api/posts/:id/visibility  { visibility }
// The owner chooses who can see a frame. An admin can unpublish a public frame (moderation).
export async function changeVisibility(req, res) {
  const id = parseId(req);
  const existing = await getPostOr404(id);
  if (existing.user_id !== req.user.id && req.user.role !== ROLES.ADMIN) {
    throw new AppError("You can only change visibility of your own frames", 403);
  }
  const visibility = req.body?.visibility;
  if (!VISIBILITIES.includes(visibility)) {
    throw new AppError("Visibility must be private, shared or public", 400);
  }
  const post = await setVisibility(id, visibility);
  await logActivity(req.user.id, `set "${post.title}" to ${visibility}`, post.project_id);
  if (req.user.id !== existing.user_id) {
    await notify(existing.user_id, `An admin changed "${post.title}" to ${visibility}.`, `/posts/${id}`);
  }
  res.json({ message: "Visibility updated", post });
}
