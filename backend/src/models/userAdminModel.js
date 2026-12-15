import pool from "../config/db.js";

export async function findAllUsers() {
  const result = await pool.query(
    "SELECT id, name, email, role, created_at FROM users ORDER BY id",
  );
  return result.rows;
}

export async function updateUserRole(id, role) {
  const result = await pool.query(
    `UPDATE users SET role = $1 WHERE id = $2
RETURNING id, name, email, role, created_at`,
    [role, id],
  );
  return result.rows[0];
}

// Posts written by this user are removed too (ON DELETE CASCADE on posts.user_id).
export async function deleteUserById(id) {
  const result = await pool.query("DELETE FROM users WHERE id = $1", [id]);
  return result.rowCount > 0;
}

