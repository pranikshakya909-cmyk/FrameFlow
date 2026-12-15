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
}

// Every query joins users so the frontend can show who posted it.
const SELECT_POST = `
SELECT p.id, p.title, p.caption, p.image_url, p.category, p.user_id,
       p.created_at, p.updated_at, u.name AS author_name
FROM posts p
JOIN users u ON u.id = p.user_id`;

export async function findAllPosts() {
  const result = await pool.query(`${SELECT_POST} ORDER BY p.created_at DESC`);
  return result.rows;
}

export async function findPostById(id) {
  const result = await pool.query(`${SELECT_POST} WHERE p.id = $1`, [id]);
  return result.rows[0];
}

export async function createPost({ title, caption, imageUrl, category, userId }) {
  const result = await pool.query(
    `INSERT INTO posts (title, caption, image_url, category, user_id)
VALUES ($1, $2, $3, $4, $5)
RETURNING id`,
    [title, caption, imageUrl, category, userId],
  );
  return findPostById(result.rows[0].id);
}

export async function updatePost(id, { title, caption, imageUrl, category }) {
  await pool.query(
    `UPDATE posts
SET title = $1, caption = $2, image_url = $3, category = $4, updated_at = NOW()
WHERE id = $5`,
    [title, caption, imageUrl, category, id],
  );
  return findPostById(id);
}

export async function deletePost(id) {
  await pool.query("DELETE FROM posts WHERE id = $1", [id]);
}
