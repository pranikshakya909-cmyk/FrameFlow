import pool from "../config/db.js";

export async function createCommentsTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS comments (
id SERIAL PRIMARY KEY,
post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
body VARCHAR(500) NOT NULL,
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  // Added in Sprint 6: a comment can point at a second of a video and be resolved.
  await pool.query("ALTER TABLE comments ADD COLUMN IF NOT EXISTS time_marker INTEGER");
  await pool.query("ALTER TABLE comments ADD COLUMN IF NOT EXISTS resolved BOOLEAN NOT NULL DEFAULT FALSE");
}

const SELECT_COMMENT = `
SELECT cm.id, cm.post_id, cm.user_id, cm.body, cm.time_marker, cm.resolved, cm.created_at, cm.updated_at,
       u.name AS author_name, u.avatar_url AS author_avatar
FROM comments cm
JOIN users u ON u.id = cm.user_id`;

export async function findCommentsByPost(postId) {
  const result = await pool.query(
    `${SELECT_COMMENT} WHERE cm.post_id = $1 ORDER BY cm.time_marker NULLS LAST, cm.created_at ASC`,
    [postId],
  );
  return result.rows;
}

export async function findCommentById(id) {
  const result = await pool.query(`${SELECT_COMMENT} WHERE cm.id = $1`, [id]);
  return result.rows[0];
}

export async function createComment({ postId, userId, body, timeMarker = null }) {
  const result = await pool.query(
    "INSERT INTO comments (post_id, user_id, body, time_marker) VALUES ($1, $2, $3, $4) RETURNING id",
    [postId, userId, body, timeMarker],
  );
  return findCommentById(result.rows[0].id);
}

export async function updateComment(id, body) {
  await pool.query("UPDATE comments SET body = $1, updated_at = NOW() WHERE id = $2", [body, id]);
  return findCommentById(id);
}

export async function deleteComment(id) {
  await pool.query("DELETE FROM comments WHERE id = $1", [id]);
}

export async function setResolved(id, resolved) {
  await pool.query("UPDATE comments SET resolved = $1 WHERE id = $2", [resolved, id]);
  return findCommentById(id);
}
