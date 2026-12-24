import pool from "../config/db.js";

export const PROJECT_STATUSES = ["draft", "in_review", "changes_requested", "approved"];
export const TASK_STAGES = ["todo", "in_progress", "review", "done"];

export async function createProjectTables() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS projects (
id SERIAL PRIMARY KEY,
owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
title VARCHAR(120) NOT NULL,
description TEXT NOT NULL DEFAULT '',
client_name VARCHAR(100) NOT NULL DEFAULT '',
status VARCHAR(20) NOT NULL DEFAULT 'draft'
CHECK (status IN ('draft', 'in_review', 'changes_requested', 'approved')),
deadline DATE,
approved_at TIMESTAMP,
approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  await pool.query(`
CREATE TABLE IF NOT EXISTS tasks (
id SERIAL PRIMARY KEY,
project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
title VARCHAR(120) NOT NULL,
stage VARCHAR(20) NOT NULL DEFAULT 'todo'
CHECK (stage IN ('todo', 'in_progress', 'review', 'done')),
due_date DATE,
position INTEGER NOT NULL DEFAULT 0,
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
}

const SELECT_PROJECT = `
SELECT pr.id, pr.owner_id, pr.title, pr.description, pr.client_name, pr.status,
       to_char(pr.deadline, 'YYYY-MM-DD') AS deadline, pr.approved_at, pr.created_at,
       u.name AS owner_name, u.avatar_url AS owner_avatar,
       ab.name AS approved_by_name,
       (SELECT COUNT(*)::int FROM tasks t WHERE t.project_id = pr.id) AS task_count,
       (SELECT COUNT(*)::int FROM tasks t WHERE t.project_id = pr.id AND t.stage = 'done') AS done_count,
       (SELECT COUNT(*)::int FROM posts p WHERE p.project_id = pr.id) AS frame_count
FROM projects pr
JOIN users u ON u.id = pr.owner_id
LEFT JOIN users ab ON ab.id = pr.approved_by`;

// A creator sees their own projects, an admin sees all, a client sees projects
// that were sent for review (not drafts).
export async function findProjectsFor(user) {
  const where = [];
  const values = [];
  if (user.role === "admin") {
    // everything
  } else if (user.role === "teacher") {
    values.push(user.id);
    where.push(`(pr.owner_id = $1 OR pr.status <> 'draft')`);
  } else {
    values.push(user.id);
    where.push("pr.owner_id = $1");
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const result = await pool.query(
    `${SELECT_PROJECT} ${clause} ORDER BY pr.deadline NULLS LAST, pr.created_at DESC`,
    values,
  );
  return result.rows;
}

export async function findProjectById(id) {
  const result = await pool.query(`${SELECT_PROJECT} WHERE pr.id = $1`, [id]);
  return result.rows[0];
}

export async function createProject({ ownerId, title, description, clientName, deadline }) {
  const result = await pool.query(
    `INSERT INTO projects (owner_id, title, description, client_name, deadline)
VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [ownerId, title, description, clientName, deadline],
  );
  return findProjectById(result.rows[0].id);
}

export async function updateProject(id, { title, description, clientName, deadline }) {
  await pool.query(
    `UPDATE projects SET title = $1, description = $2, client_name = $3, deadline = $4, updated_at = NOW()
WHERE id = $5`,
    [title, description, clientName, deadline, id],
  );
  return findProjectById(id);
}

export async function setProjectStatus(id, status, approverId) {
  const approved = status === "approved";
  await pool.query(
    `UPDATE projects SET status = $1, approved_at = $2, approved_by = $3, updated_at = NOW() WHERE id = $4`,
    [status, approved ? new Date() : null, approved ? approverId : null, id],
  );
  return findProjectById(id);
}

export async function deleteProject(id) {
  await pool.query("DELETE FROM projects WHERE id = $1", [id]);
}

// ---- tasks ----

export async function findTasksByProject(projectId) {
  const result = await pool.query(
    `SELECT id, project_id, title, stage, to_char(due_date, 'YYYY-MM-DD') AS due_date, position
FROM tasks WHERE project_id = $1 ORDER BY position, id`,
    [projectId],
  );
  return result.rows;
}

export async function findTaskById(id) {
  const result = await pool.query(
    `SELECT id, project_id, title, stage, to_char(due_date, 'YYYY-MM-DD') AS due_date, position
FROM tasks WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function createTask({ projectId, title, dueDate }) {
  const result = await pool.query(
    `INSERT INTO tasks (project_id, title, due_date, position)
VALUES ($1, $2, $3, COALESCE((SELECT MAX(position) + 1 FROM tasks WHERE project_id = $1 AND stage = 'todo'), 0))
RETURNING id`,
    [projectId, title, dueDate],
  );
  return findTaskById(result.rows[0].id);
}

export async function updateTask(id, { title, stage, dueDate, position }) {
  await pool.query(
    `UPDATE tasks SET title = $1, stage = $2, due_date = $3, position = $4 WHERE id = $5`,
    [title, stage, dueDate, position, id],
  );
  return findTaskById(id);
}

export async function deleteTask(id) {
  await pool.query("DELETE FROM tasks WHERE id = $1", [id]);
}

// Upcoming deadlines (projects and tasks) for the dashboard.
export async function findDeadlines(user) {
  const owner = user.role === "admin" ? "" : "AND pr.owner_id = $1";
  const values = user.role === "admin" ? [] : [user.id];
  const result = await pool.query(
    `SELECT 'project' AS kind, pr.id, pr.title, to_char(pr.deadline, 'YYYY-MM-DD') AS due, pr.id AS project_id
FROM projects pr WHERE pr.deadline IS NOT NULL AND pr.status <> 'approved' ${owner}
UNION ALL
SELECT 'task', t.id, t.title, to_char(t.due_date, 'YYYY-MM-DD'), t.project_id
FROM tasks t JOIN projects pr ON pr.id = t.project_id
WHERE t.due_date IS NOT NULL AND t.stage <> 'done' ${owner}
ORDER BY due`,
    values,
  );
  return result.rows;
}
