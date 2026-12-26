import { AppError } from "../utils/AppError.js";

// Roles used across the app. Keep them in one place so routes read clearly.
export const ROLES = {
  ADMIN: "admin",
  TEACHER: "teacher",
  STUDENT: "student",
};

// Use after `protect`. Example: router.get("/", protect, authorize("admin"), handler)
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError("Not logged in", 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError("You do not have permission to do this", 403);
    }
    next();
  };
}
