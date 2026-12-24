import pool from "../config/db.js";

export async function createNotificationTables() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS notifications (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
message VARCHAR(255) NOT NULL,
link VARCHAR(200) NOT NULL DEFAULT '',
is_read BOOLEAN NOT NULL DEFAULT FALSE,
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  await pool.query(`
CREATE TABLE IF NOT EXISTS activity_logs (
id SERIAL PRIMARY KEY,
user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
action VARCHAR(100) NOT NULL,
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
}

// Notifications and logs must never break the request that caused them.
export async function notify(userId, message, link = "") {
  try {
    await pool.query("INSERT INTO notifications (user_id, message, link) VALUES ($1, $2, $3)", [
      userId,
      message.slice(0, 255),
      link,
    ]);
  } catch (err) {
    console.error("notify failed:", err.message);
  }
}

export async function notifyRole(role, message, link = "", exceptUserId = 0) {
  try {
    await pool.query(
      `INSERT INTO notifications (user_id, message, link)
SELECT id, $2, $3 FROM users WHERE role = $1 AND id <> $4`,
      [role, message.slice(0, 255), link, exceptUserId],
    );
  } catch (err) {
    console.error("notifyRole failed:", err.message);
  }
}

export async function logActivity(userId, action, projectId = null) {
  try {
    await pool.query("INSERT INTO activity_logs (user_id, project_id, action) VALUES ($1, $2, $3)", [
      userId,
      projectId,
      action.slice(0, 100),
    ]);
  } catch (err) {
    console.error("logActivity failed:", err.message);
  }
}

export async function findNotifications(userId) {
  const result = await pool.query(
    "SELECT id, message, link, is_read, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50",
    [userId],
  );
  return result.rows;
}

export async function markAllRead(userId) {
  await pool.query("UPDATE notifications SET is_read = TRUE WHERE user_id = $1", [userId]);
}

export async function findActivity({ projectId, limit = 100 } = {}) {
  const values = [limit];
  let where = "";
  if (projectId) {
    values.push(projectId);
    where = "WHERE a.project_id = $2";
  }
  const result = await pool.query(
    `SELECT a.id, a.action, a.project_id, a.created_at, u.name AS user_name
FROM activity_logs a LEFT JOIN users u ON u.id = a.user_id
${where} ORDER BY a.created_at DESC, a.id DESC LIMIT $1`,
    values,
  );
  return result.rows;
}
