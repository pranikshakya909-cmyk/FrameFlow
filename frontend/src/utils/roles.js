// Role names used by the backend.
export const ROLES = {
  ADMIN: "admin",
  TEACHER: "teacher",
  STUDENT: "student",
};

// These mirror the backend rules. The backend still enforces them; this only decides
// which buttons to show.
//   edit   - the owner, a teacher or an admin
//   delete - the owner or an admin
export function canEditPost(user, post) {
  return post.user_id === user.id || [ROLES.TEACHER, ROLES.ADMIN].includes(user.role);
}

export function canDeletePost(user, post) {
  return post.user_id === user.id || user.role === ROLES.ADMIN;
}
