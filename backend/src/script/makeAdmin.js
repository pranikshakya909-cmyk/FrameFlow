// Usage: npm run make-admin -- someone@example.com
import pool from "../config/db.js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.log("Usage: npm run make-admin -- someone@example.com");
  process.exit(1);
}
try {
  const result = await pool.query(
    "UPDATE users SET role = 'admin' WHERE email = $1 RETURNING id, name, email, role",
    [email],
  );
  if (result.rowCount === 0) {
    console.log("No user found with that email. Register first.");
  } else {
    console.table(result.rows);
  }
} finally {
  await pool.end();
}
