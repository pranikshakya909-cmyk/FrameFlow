const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const CATEGORIES = ["photography", "film", "other"];

// ---- Auth -------------------------------------------------------------

export function validateRegister(body) {
  const { name, email, password } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}

// ---- Profile ----------------------------------------------------------

// Returns { error } or { value }. Missing fields keep the current value.
export function validateProfile(body, current) {
  const name = body?.name === undefined ? current.name : body.name;
  const bio = body?.bio === undefined ? current.bio : body.bio;
  if (typeof name !== "string" || name.trim().length < 2) {
    return { error: "Name must be at least 2 characters" };
  }
  if (name.trim().length > 100) {
    return { error: "Name must be at most 100 characters" };
  }
  if (typeof bio !== "string" || bio.length > 300) {
    return { error: "Bio must be at most 300 characters" };
  }
  return { value: { name: name.trim(), bio: bio.trim() } };
}

export function validatePasswordChange(body) {
  const { currentPassword, newPassword } = body ?? {};
  if (typeof currentPassword !== "string" || typeof newPassword !== "string" || !currentPassword) {
    return "Current password and new password are required";
  }
  if (newPassword.length < 8 || newPassword.length > 72) {
    return "New password must be 8 to 72 characters";
  }
  if (newPassword === currentPassword) {
    return "New password must be different from the current one";
  }
  return null;
}

// ---- Frames (posts) ---------------------------------------------------

// `challengeId` may be missing, empty or a number (form fields arrive as text).
function parseChallengeId(value) {
  if (value === undefined || value === null || value === "" || value === "null") {
    return { id: null };
  }
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) return { error: "Challenge is not valid" };
  return { id };
}

// Returns { error } or { value } with trimmed, safe values.
export function validatePost(body) {
  const { title, caption = "", category = "photography" } = body ?? {};
  if (typeof title !== "string" || title.trim().length < 3) {
    return { error: "Title must be at least 3 characters" };
  }
  if (title.trim().length > 120) {
    return { error: "Title must be at most 120 characters" };
  }
  if (typeof caption !== "string" || caption.length > 1000) {
    return { error: "Caption must be at most 1000 characters" };
  }
  if (!CATEGORIES.includes(category)) {
    return { error: "Category must be photography, film or other" };
  }
  const challenge = parseChallengeId(body?.challengeId);
  if (challenge.error) return { error: challenge.error };

  const visibility = body?.visibility ?? "public";
  if (!VISIBILITIES.includes(visibility)) {
    return { error: "Visibility must be private, shared or public" };
  }
  const tags = normaliseTags(body?.tags);
  if (tags === null) return { error: "Tags must be at most 8 words, 20 characters each" };

  let projectId = null;
  if (body?.projectId !== undefined && body.projectId !== "" && body.projectId !== "null") {
    projectId = Number(body.projectId);
    if (!Number.isInteger(projectId) || projectId < 1) return { error: "Invalid project" };
  }
  return {
    value: {
      title: title.trim(),
      caption: caption.trim(),
      category,
      challengeId: challenge.id,
      visibility,
      tags,
      projectId,
    },
  };
}

export const VISIBILITIES = ["private", "shared", "public"];

// "Travel, nepal ,film" -> "travel,nepal,film". Returns null when it is too long.
function normaliseTags(raw) {
  if (raw === undefined || raw === null || raw === "") return "";
  if (typeof raw !== "string") return null;
  const list = [
    ...new Set(
      raw
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  if (list.length > 8 || list.some((t) => t.length > 20)) return null;
  return list.join(",");
}

// ---- Comments ---------------------------------------------------------

export function validateComment(body) {
  const text = body?.body;
  if (typeof text !== "string" || text.trim().length < 1) {
    return { error: "Comment cannot be empty" };
  }
  if (text.trim().length > 500) {
    return { error: "Comment must be at most 500 characters" };
  }
  return { value: text.trim() };
}

// Optional second in the video that a comment points at.
export function parseTimeMarker(raw) {
  if (raw === undefined || raw === null || raw === "") return { value: null };
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 86400) return { error: "Invalid time in the video" };
  return { value: n };
}

// ---- Projects and tasks (Sprint 6) -------------------------------------

function parseDate(raw) {
  if (raw === undefined || raw === null || raw === "") return { value: null };
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(Date.parse(raw))) {
    return { error: "Date must look like 2027-01-31" };
  }
  return { value: raw };
}

export function validateProject(body) {
  const { title, description = "", clientName = "" } = body ?? {};
  if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 120) {
    return { error: "Project title must be 3 to 120 characters" };
  }
  if (typeof description !== "string" || description.length > 2000) {
    return { error: "Description must be at most 2000 characters" };
  }
  if (typeof clientName !== "string" || clientName.length > 100) {
    return { error: "Client name must be at most 100 characters" };
  }
  const deadline = parseDate(body?.deadline);
  if (deadline.error) return { error: deadline.error };
  return {
    value: {
      title: title.trim(),
      description: description.trim(),
      clientName: clientName.trim(),
      deadline: deadline.value,
    },
  };
}

export const TASK_STAGE_LIST = ["todo", "in_progress", "review", "done"];

export function validateTask(body, current) {
  const title = body?.title ?? current?.title;
  if (typeof title !== "string" || title.trim().length < 2 || title.trim().length > 120) {
    return { error: "Task title must be 2 to 120 characters" };
  }
  const stage = body?.stage ?? current?.stage ?? "todo";
  if (!TASK_STAGE_LIST.includes(stage)) return { error: "Stage must be todo, in_progress, review or done" };
  const due = parseDate(body?.dueDate !== undefined ? body.dueDate : current?.due_date);
  if (due.error) return { error: due.error };
  let position = body?.position ?? current?.position ?? 0;
  position = Number(position);
  if (!Number.isInteger(position) || position < 0) return { error: "Invalid position" };
  return { value: { title: title.trim(), stage, dueDate: due.value, position } };
}

// ---- Challenges -------------------------------------------------------

export function validateChallenge(body) {
  const { title, description = "", deadline = "" } = body ?? {};
  if (typeof title !== "string" || title.trim().length < 3) {
    return { error: "Title must be at least 3 characters" };
  }
  if (title.trim().length > 100) {
    return { error: "Title must be at most 100 characters" };
  }
  if (typeof description !== "string" || description.length > 2000) {
    return { error: "Description must be at most 2000 characters" };
  }
  let date = null;
  if (typeof deadline === "string" && deadline.trim()) {
    if (!DATE_REGEX.test(deadline.trim()) || Number.isNaN(Date.parse(deadline.trim()))) {
      return { error: "Deadline must be a date like 2026-12-31" };
    }
    date = deadline.trim();
  }
  return {
    value: { title: title.trim(), description: description.trim(), deadline: date },
  };
}
