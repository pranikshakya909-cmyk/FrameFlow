import { AppError } from "../utils/AppError.js";
import { validateProject, validateTask } from "../utils/validator.js";
import { ROLES } from "../middleware/roleMiddleware.js";
import { findAllPosts } from "../models/postModel.js";
import { findActivity, logActivity, notify, notifyRole } from "../models/notificationModel.js";
import {
  createProject,
  createTask,
  deleteProject,
  deleteTask,
  findDeadlines,
  findProjectById,
  findProjectsFor,
  findTaskById,
  findTasksByProject,
  setProjectStatus,
  updateProject,
  updateTask,
} from "../models/projectModel.js";

function parseId(value, label) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError(`Invalid ${label} id`, 400);
  return id;
}

const isOwnerOrAdmin = (user, project) => project.owner_id === user.id || user.role === ROLES.ADMIN;

// Creators see their own projects, admins see all, clients see projects sent for review.
function canSee(user, project) {
  return isOwnerOrAdmin(user, project) || (user.role === ROLES.TEACHER && project.status !== "draft");
}

async function getProjectOr404(id, user) {
  const project = await findProjectById(id);
  if (!project || !canSee(user, project)) throw new AppError("Project not found", 404);
  return project;
}

function assertEditable(user, project) {
  if (!isOwnerOrAdmin(user, project)) throw new AppError("Only the owner of the project can do this", 403);
  if (project.status === "approved") {
    throw new AppError("This project is approved and locked", 400);
  }
}

// GET /api/projects
export async function listProjects(req, res) {
  res.json({ projects: await findProjectsFor(req.user) });
}

// GET /api/projects/deadlines  (what is due soon, for the dashboard and the deadline list)
export async function listDeadlines(req, res) {
  res.json({ deadlines: await findDeadlines(req.user) });
}

// GET /api/projects/:id
export async function getProject(req, res) {
  const project = await getProjectOr404(parseId(req.params.id, "project"), req.user);
  const [tasks, posts, activity] = await Promise.all([
    findTasksByProject(project.id),
    findAllPosts({ projectId: project.id, viewer: req.user }),
    findActivity({ projectId: project.id, limit: 30 }),
  ]);
  res.json({ project, tasks, posts, activity });
}

// POST /api/projects  (creators and admins; clients cannot start projects)
export async function create(req, res) {
  if (req.user.role === ROLES.TEACHER) throw new AppError("Clients cannot create projects", 403);
  const { error, value } = validateProject(req.body);
  if (error) throw new AppError(error, 400);
  const project = await createProject({ ...value, ownerId: req.user.id });
  await logActivity(req.user.id, `created project "${project.title}"`, project.id);
  res.status(201).json({ message: "Project created", project });
}

// PUT /api/projects/:id
export async function update(req, res) {
  const existing = await getProjectOr404(parseId(req.params.id, "project"), req.user);
  assertEditable(req.user, existing);
  const { error, value } = validateProject(req.body);
  if (error) throw new AppError(error, 400);
  const project = await updateProject(existing.id, value);
  await logActivity(req.user.id, `edited project "${project.title}"`, project.id);
  res.json({ message: "Project updated", project });
}

// DELETE /api/projects/:id  (frames stay, they are just unlinked)
export async function remove(req, res) {
  const existing = await getProjectOr404(parseId(req.params.id, "project"), req.user);
  if (!isOwnerOrAdmin(req.user, existing)) throw new AppError("Only the owner can delete a project", 403);
  await deleteProject(existing.id);
  await logActivity(req.user.id, `deleted project "${existing.title}"`);
  res.json({ message: "Project deleted" });
}

// PATCH /api/projects/:id/status  { status }
// Creator: draft or changes_requested -> in_review (send for review), or back to draft.
// Client / admin: in_review -> approved or changes_requested.
// Approving locks the project and records who approved it and when.
export async function changeStatus(req, res) {
  const existing = await getProjectOr404(parseId(req.params.id, "project"), req.user);
  const next = req.body?.status;
  const user = req.user;
  const link = `/projects/${existing.id}`;

  if (next === "in_review") {
    if (!isOwnerOrAdmin(user, existing)) throw new AppError("Only the owner can send a project for review", 403);
    if (!["draft", "changes_requested"].includes(existing.status)) {
      throw new AppError("This project cannot be sent for review right now", 400);
    }
    const project = await setProjectStatus(existing.id, "in_review", null);
    await logActivity(user.id, `sent "${project.title}" for review`, project.id);
    await notifyRole(ROLES.TEACHER, `"${project.title}" is waiting for your review.`, link, user.id);
    return res.json({ message: "Sent for review", project });
  }

  if (next === "draft") {
    if (!isOwnerOrAdmin(user, existing)) throw new AppError("Only the owner can do this", 403);
    if (existing.status !== "changes_requested") throw new AppError("Only projects with requested changes can go back to draft", 400);
    const project = await setProjectStatus(existing.id, "draft", null);
    await logActivity(user.id, `moved "${project.title}" back to draft`, project.id);
    return res.json({ message: "Moved back to draft", project });
  }

  if (next === "approved" || next === "changes_requested") {
    if (![ROLES.TEACHER, ROLES.ADMIN].includes(user.role)) {
      throw new AppError("Only a client or an admin can approve or request changes", 403);
    }
    if (existing.status !== "in_review") throw new AppError("The project is not waiting for review", 400);
    const project = await setProjectStatus(existing.id, next, user.id);
    const text = next === "approved" ? "approved" : "asked for changes on";
    await logActivity(user.id, `${text} "${project.title}"`, project.id);
    await notify(existing.owner_id, `${user.name} ${text} "${project.title}".`, link);
    return res.json({ message: next === "approved" ? "Project approved" : "Changes requested", project });
  }

  throw new AppError("Status must be draft, in_review, changes_requested or approved", 400);
}

// ---- tasks (Kanban board) ----

// POST /api/projects/:id/tasks  { title, dueDate }
export async function addTask(req, res) {
  const project = await getProjectOr404(parseId(req.params.id, "project"), req.user);
  assertEditable(req.user, project);
  const { error, value } = validateTask(req.body);
  if (error) throw new AppError(error, 400);
  const task = await createTask({ projectId: project.id, title: value.title, dueDate: value.dueDate });
  await logActivity(req.user.id, `added task "${task.title}"`, project.id);
  res.status(201).json({ message: "Task added", task });
}

async function getTaskWithProject(req) {
  const task = await findTaskById(parseId(req.params.id, "task"));
  if (!task) throw new AppError("Task not found", 404);
  const project = await getProjectOr404(task.project_id, req.user);
  assertEditable(req.user, project);
  return { task, project };
}

// PUT /api/tasks/:id  { title?, stage?, dueDate?, position? }   drag and drop sends stage + position
export async function editTask(req, res) {
  const { task, project } = await getTaskWithProject(req);
  const { error, value } = validateTask(req.body, task);
  if (error) throw new AppError(error, 400);
  const updated = await updateTask(task.id, value);
  if (updated.stage !== task.stage) {
    await logActivity(req.user.id, `moved task "${updated.title}" to ${updated.stage.replace("_", " ")}`, project.id);
  }
  res.json({ message: "Task updated", task: updated });
}

// DELETE /api/tasks/:id
export async function removeTask(req, res) {
  const { task, project } = await getTaskWithProject(req);
  await deleteTask(task.id);
  await logActivity(req.user.id, `removed task "${task.title}"`, project.id);
  res.json({ message: "Task deleted" });
}
