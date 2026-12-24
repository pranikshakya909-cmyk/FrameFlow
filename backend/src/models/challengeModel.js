import pool from "../config/db.js";

export async function createChallengesTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS challenges (
id SERIAL PRIMARY KEY,
title VARCHAR(100) NOT NULL,
description TEXT NOT NULL DEFAULT '',
cover_url TEXT NOT NULL DEFAULT '',
deadline DATE,
created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
}

const SELECT_CHALLENGE = `
SELECT c.id, c.title, c.description, c.cover_url,
       to_char(c.deadline, 'YYYY-MM-DD') AS deadline,
       c.created_at, c.updated_at,
       (SELECT COUNT(*)::int FROM posts p WHERE p.challenge_id = c.id) AS frame_count
FROM challenges c`;

export async function findAllChallenges() {
  const result = await pool.query(`${SELECT_CHALLENGE} ORDER BY c.created_at DESC`);
  return result.rows;
}

export async function findChallengeById(id) {
  const result = await pool.query(`${SELECT_CHALLENGE} WHERE c.id = $1`, [id]);
  return result.rows[0];
}

export async function createChallenge({ title, description, deadline, coverUrl, userId }) {
  const result = await pool.query(
    `INSERT INTO challenges (title, description, deadline, cover_url, created_by)
VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [title, description, deadline, coverUrl, userId],
  );
  return findChallengeById(result.rows[0].id);
}

export async function updateChallenge(id, { title, description, deadline, coverUrl }) {
  await pool.query(
    `UPDATE challenges
SET title = $1, description = $2, deadline = $3, cover_url = $4, updated_at = NOW()
WHERE id = $5`,
    [title, description, deadline, coverUrl, id],
  );
  return findChallengeById(id);
}

// Frames in the challenge stay; their challenge_id becomes NULL (ON DELETE SET NULL).
export async function deleteChallenge(id) {
  await pool.query("DELETE FROM challenges WHERE id = $1", [id]);
}
