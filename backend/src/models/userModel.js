import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS users (
id SERIAL PRIMARY KEY,
name VARCHAR(100) NOT NULL,
email VARCHAR(255) UNIQUE NOT NULL,
password_hash TEXT NOT NULL,
role VARCHAR(20) NOT NULL DEFAULT 'student'
CHECK (role IN ('admin', 'teacher', 'student')),
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  // Added in Sprint 5. Safe to run on a database that already has users.
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT");
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS bio VARCHAR(300) NOT NULL DEFAULT ''");
}

export const PUBLIC_COLUMNS = "id, name, email, role, avatar_url, bio, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function findByIdWithHash(id) {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return result.rows[0];
}

export async function createUser(name, email, passwordHash, avatarUrl) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, avatar_url)
VALUES ($1, $2, $3, $4)
RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, avatarUrl],
  );
  return result.rows[0];
}

export async function updateProfile(id, { name, bio, avatarUrl }) {
  const result = await pool.query(
    `UPDATE users SET name = $1, bio = $2, avatar_url = $3
WHERE id = $4
RETURNING ${PUBLIC_COLUMNS}`,
    [name, bio, avatarUrl, id],
  );
  return result.rows[0];
}

export async function updatePasswordHash(id, passwordHash) {
  await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [passwordHash, id]);
}
