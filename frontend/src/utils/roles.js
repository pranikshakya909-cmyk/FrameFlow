// Role names used by the backend.
export const ROLES = {
  ADMIN: "admin",
  TEACHER: "teacher",
  STUDENT: "student",
};

// Friendly names for the three roles
export const ROLE_LABELS = {
  admin: "Admin",
  teacher: "Client",
  student: "Creator",
};

// These mirror the backend rules. The backend still enforces them; this only decides
// which buttons to show.
//   frame edit      - the owner, a teacher or an admin
//   frame delete    - the owner or an admin
//   comment edit    - the author only
//   comment delete  - the author or an admin
export function canEditPost(user, post) {
  return post.user_id === user.id || [ROLES.TEACHER, ROLES.ADMIN].includes(user.role);
}

export function canDeletePost(user, post) {
  return post.user_id === user.id || user.role === ROLES.ADMIN;
}

export function canEditComment(user, comment) {
  return comment.user_id === user.id;
}

export function canDeleteComment(user, comment) {
  return comment.user_id === user.id || user.role === ROLES.ADMIN;
}
