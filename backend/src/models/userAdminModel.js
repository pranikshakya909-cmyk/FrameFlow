import pool from "../config/db.js";

export async function findAllUsers() {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.role, u.avatar_url, u.created_at,
            (SELECT COUNT(*)::int FROM posts p WHERE p.user_id = u.id) AS frame_count
     FROM users u ORDER BY u.id`,
  );
  return result.rows;
}

export async function updateUserRole(id, role) {
  const result = await pool.query(
    `UPDATE users SET role = $1 WHERE id = $2
RETURNING id, name, email, role, avatar_url, created_at`,
    [role, id],
  );
  return result.rows[0];
}

// Files that belong to a user, so they can be deleted from disk with the account.
export async function findUserFiles(id) {
  const result = await pool.query(
    `SELECT avatar_url AS path FROM users WHERE id = $1
     UNION ALL
     SELECT image_url FROM posts WHERE user_id = $1`,
    [id],
  );
  return result.rows.map((row) => row.path).filter(Boolean);
}

// Frames and comments written by this user are removed too (ON DELETE CASCADE).
export async function deleteUserById(id) {
  const result = await pool.query("DELETE FROM users WHERE id = $1", [id]);
  return result.rowCount > 0;
}
