import pool from "../config/db.js";

export const CATEGORIES = ["photography", "film", "other"];

export async function createPostsTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS posts (
id SERIAL PRIMARY KEY,
title VARCHAR(120) NOT NULL,
caption TEXT NOT NULL DEFAULT '',
image_url TEXT NOT NULL DEFAULT '',
category VARCHAR(20) NOT NULL DEFAULT 'photography'
CHECK (category IN ('photography', 'film', 'other')),
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  // Added in Sprint 5: a frame can be entered into a challenge.
  await pool.query(
    "ALTER TABLE posts ADD COLUMN IF NOT EXISTS challenge_id INTEGER REFERENCES challenges(id) ON DELETE SET NULL",
  );
  // Added in Sprint 6: video portfolio fields.
  await pool.query("ALTER TABLE posts ADD COLUMN IF NOT EXISTS media_type VARCHAR(10) NOT NULL DEFAULT 'image'");
  await pool.query(
    "ALTER TABLE posts ADD COLUMN IF NOT EXISTS visibility VARCHAR(10) NOT NULL DEFAULT 'public' CHECK (visibility IN ('private', 'shared', 'public'))",
  );
  await pool.query("ALTER TABLE posts ADD COLUMN IF NOT EXISTS tags VARCHAR(255) NOT NULL DEFAULT ''");
  await pool.query("ALTER TABLE posts ADD COLUMN IF NOT EXISTS views INTEGER NOT NULL DEFAULT 0");
  await pool.query(
    "ALTER TABLE posts ADD COLUMN IF NOT EXISTS project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL",
  );
}

// Every query joins users (and the challenge) so the frontend can show who posted it.
const SELECT_POST = `
SELECT p.id, p.title, p.caption, p.image_url, p.category, p.user_id, p.challenge_id,
       p.media_type, p.visibility, p.tags, p.views, p.project_id, pr.title AS project_title,
       p.created_at, p.updated_at,
       u.name AS author_name, u.avatar_url AS author_avatar,
       c.title AS challenge_title,
       (SELECT COUNT(*)::int FROM comments cm WHERE cm.post_id = p.id) AS comment_count
FROM posts p
JOIN users u ON u.id = p.user_id
LEFT JOIN challenges c ON c.id = p.challenge_id
LEFT JOIN projects pr ON pr.id = p.project_id`;

// Who may see a frame: public for everyone, shared for clients (and the owner),
// private for the owner only. Admins see everything.
export function canView(viewer, post) {
  if (post.visibility === "public") return true;
  if (!viewer) return false;
  if (viewer.role === "admin" || post.user_id === viewer.id) return true;
  return post.visibility === "shared" && viewer.role === "teacher";
}

function visibleSql(viewer, values) {
  if (!viewer) return "p.visibility = 'public'";
  if (viewer.role === "admin") return "TRUE";
  values.push(viewer.id);
  const me = `$${values.length}`;
  const shared = viewer.role === "teacher" ? " OR p.visibility = 'shared'" : "";
  return `(p.visibility = 'public' OR p.user_id = ${me}${shared})`;
}

export async function findAllPosts({ challengeId, userId, projectId, q, tag, viewer } = {}) {
  const values = [];
  const where = [visibleSql(viewer, values)];
  if (projectId) {
    values.push(projectId);
    where.push(`p.project_id = $${values.length}`);
  }
  if (q) {
    values.push(`%${q}%`);
    where.push(`(p.title ILIKE $${values.length} OR p.caption ILIKE $${values.length} OR p.tags ILIKE $${values.length})`);
  }
  if (tag) {
    values.push(`%${tag}%`);
    where.push(`p.tags ILIKE $${values.length}`);
  }
  if (challengeId) {
    values.push(challengeId);
    where.push(`p.challenge_id = $${values.length}`);
  }
  if (userId) {
    values.push(userId);
    where.push(`p.user_id = $${values.length}`);
  }
  const clause = `WHERE ${where.join(" AND ")}`;
  const result = await pool.query(`${SELECT_POST} ${clause} ORDER BY p.created_at DESC`, values);
  return result.rows;
}

export async function findPostById(id) {
  const result = await pool.query(`${SELECT_POST} WHERE p.id = $1`, [id]);
  return result.rows[0];
}

export async function createPost({ title, caption, imageUrl, mediaType, category, challengeId, visibility, tags, projectId, userId }) {
  const result = await pool.query(
    `INSERT INTO posts (title, caption, image_url, media_type, category, challenge_id, visibility, tags, project_id, user_id)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
RETURNING id`,
    [title, caption, imageUrl, mediaType, category, challengeId, visibility, tags, projectId, userId],
  );
  return findPostById(result.rows[0].id);
}

export async function updatePost(id, { title, caption, imageUrl, mediaType, category, challengeId, visibility, tags, projectId }) {
  await pool.query(
    `UPDATE posts
SET title = $1, caption = $2, image_url = $3, media_type = $4, category = $5, challenge_id = $6,
    visibility = $7, tags = $8, project_id = $9, updated_at = NOW()
WHERE id = $10`,
    [title, caption, imageUrl, mediaType, category, challengeId, visibility, tags, projectId, id],
  );
  return findPostById(id);
}

export async function deletePost(id) {
  await pool.query("DELETE FROM posts WHERE id = $1", [id]);
}

export async function addView(id) {
  await pool.query("UPDATE posts SET views = views + 1 WHERE id = $1", [id]);
}

export async function setVisibility(id, visibility) {
  await pool.query("UPDATE posts SET visibility = $1, updated_at = NOW() WHERE id = $2", [visibility, id]);
  return findPostById(id);
}

// Numbers for the creator dashboard.
export async function portfolioStats(userId) {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE visibility = 'public')::int AS public_count,
            COALESCE(SUM(views), 0)::int AS views
FROM posts WHERE user_id = $1`,
    [userId],
  );
  return result.rows[0];
}
