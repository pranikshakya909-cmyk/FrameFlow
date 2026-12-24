import { AppError } from "../utils/AppError.js";
import { addView, findAllPosts, findPostById } from "../models/postModel.js";

// Public portfolio: no login needed, only frames set to "public" are ever returned.

// GET /api/public/portfolio?q=&tag=
export async function publicPortfolio(req, res) {
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 60) : "";
  const tag = typeof req.query.tag === "string" ? req.query.tag.trim().toLowerCase().slice(0, 20) : "";
  const posts = await findAllPosts({ q, tag, viewer: null });
  const tags = [...new Set(posts.flatMap((p) => p.tags.split(",").filter(Boolean)))].sort();
  res.json({ posts, tags });
}

// GET /api/public/portfolio/:id
export async function publicFrame(req, res) {
  const id = Number(req.params.id);
  const post = Number.isInteger(id) ? await findPostById(id) : null;
  if (!post || post.visibility !== "public") throw new AppError("Frame not found", 404);
  await addView(post.id);
  post.views += 1;
  res.json({ post });
}
