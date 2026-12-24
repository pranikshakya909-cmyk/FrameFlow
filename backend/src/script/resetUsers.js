import pool from "../config/db.js";
try {
  await pool.query("DROP TABLE IF EXISTS notifications, activity_logs, comments, posts, tasks, projects, challenges, users CASCADE");
  console.log("All tables dropped. Restart the server to create it again.");
} finally {
  await pool.end();
}