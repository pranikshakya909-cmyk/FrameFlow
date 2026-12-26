import { AppError } from "../utils/AppError.js";
import { parseTimeMarker, validateComment } from "../utils/validator.js";
import { logActivity, notify } from "../models/notificationModel.js";
import { ROLES } from "../middleware/roleMiddleware.js";
import { canView, findPostById } from "../models/postModel.js";
import {
  createComment,
  deleteComment,
  findCommentById,
  findCommentsByPost,
  setResolved,
  updateComment,
} from "../models/commentModel.js";

function parseId(value, label) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(`Invalid ${label} id`, 400);
  }
  return id;
}

async function getCommentOr404(id) {
  const comment = await findCommentById(id);
  if (!comment) throw new AppError("Comment not found", 404);
  return comment;
}

// GET /api/posts/:id/comments
async function getVisiblePost(req) {
  const post = await findPostById(parseId(req.params.id, "post"));
  if (!post || !canView(req.user, post)) throw new AppError("Post not found", 404);
  return post;
}

export async function listComments(req, res) {
  const post = await getVisiblePost(req);
  const postId = post.id;
  const comments = await findCommentsByPost(postId);
  res.json({ comments });
}

// POST /api/posts/:id/comments  { body }
export async function addComment(req, res) {
  const post = await getVisiblePost(req);
  const postId = post.id;
  const { error, value } = validateComment(req.body);
  if (error) throw new AppError(error, 400);
  const marker = parseTimeMarker(req.body?.timeMarker);
  if (marker.error) throw new AppError(marker.error, 400);
  const comment = await createComment({ postId, userId: req.user.id, body: value, timeMarker: marker.value });
  await logActivity(req.user.id, `commented on "${post.title}"`, post.project_id);
  if (post.user_id !== req.user.id) {
    await notify(post.user_id, `${req.user.name} commented on "${post.title}".`, `/posts/${postId}`);
  }
  res.status(201).json({ message: "Comment added", comment });
}

// PUT /api/comments/:id  { body }   Only the person who wrote it can edit it.
export async function editComment(req, res) {
  const id = parseId(req.params.id, "comment");
  const existing = await getCommentOr404(id);
  if (existing.user_id !== req.user.id) {
    throw new AppError("You can only edit your own comments", 403);
  }
  const { error, value } = validateComment(req.body);
  if (error) throw new AppError(error, 400);
  const comment = await updateComment(id, value);
  res.json({ message: "Comment updated", comment });
}

// DELETE /api/comments/:id   The author or an admin (moderation).
export async function removeComment(req, res) {
  const id = parseId(req.params.id, "comment");
  const existing = await getCommentOr404(id);
  if (existing.user_id !== req.user.id && req.user.role !== ROLES.ADMIN) {
    throw new AppError("You can only delete your own comments", 403);
  }
  await deleteComment(id);
  res.json({ message: "Comment deleted" });
}

// PATCH /api/comments/:id/resolve  { resolved: true|false }
// The creator who owns the frame (or an admin) marks feedback as done.
export async function resolveComment(req, res) {
  const id = parseId(req.params.id, "comment");
  const existing = await getCommentOr404(id);
  const post = await findPostById(existing.post_id);
  if (post.user_id !== req.user.id && req.user.role !== ROLES.ADMIN) {
    throw new AppError("Only the owner of the frame can resolve feedback", 403);
  }
  const resolved = req.body?.resolved !== false;
  const comment = await setResolved(id, resolved);
  if (resolved && existing.user_id !== req.user.id) {
    await notify(existing.user_id, `Your feedback on "${post.title}" was resolved.`, `/posts/${post.id}`);
  }
  res.json({ message: resolved ? "Comment resolved" : "Comment reopened", comment });
}
