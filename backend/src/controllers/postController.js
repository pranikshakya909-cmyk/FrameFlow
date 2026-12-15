import { AppError } from "../utils/AppError.js";
import { validatePost } from "../utils/validator.js";
import { ROLES } from "../middleware/roleMiddleware.js";
import {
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

// RBAC rules for posts:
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

export async function listPosts(req, res) {
  const posts = await findAllPosts();
  res.json({ posts });
}

export async function getPost(req, res) {
  const post = await getPostOr404(parseId(req));
  res.json({ post });
}

export async function create(req, res) {
  const { error, value } = validatePost(req.body);
  if (error) throw new AppError(error, 400);
  const post = await createPost({ ...value, userId: req.user.id });
  res.status(201).json({ message: "Post created", post });
}

export async function update(req, res) {
  const id = parseId(req);
  const existing = await getPostOr404(id);
  if (!canUpdate(req.user, existing)) {
    throw new AppError("You can only edit your own posts", 403);
  }
  const { error, value } = validatePost(req.body);
  if (error) throw new AppError(error, 400);
  const post = await updatePost(id, value);
  res.json({ message: "Post updated", post });
}

export async function remove(req, res) {
  const id = parseId(req);
  const existing = await getPostOr404(id);
  if (!canDelete(req.user, existing)) {
    throw new AppError("You can only delete your own posts", 403);
  }
  await deletePost(id);
  res.json({ message: "Post deleted" });
}
