import { AppError } from "../utils/AppError.js";
import { ROLES } from "../middleware/roleMiddleware.js";
import { deleteUserById, findAllUsers, findUserFiles, updateUserRole } from "../models/userAdminModel.js";
import { deleteUpload } from "../utils/files.js";

export async function listUsers(req, res) {
  const users = await findAllUsers();
  res.json({ users });
}

export async function changeRole(req, res) {
  const id = Number(req.params.id);
  const { role } = req.body ?? {};
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  if (!Object.values(ROLES).includes(role)) {
    throw new AppError("Role must be admin, teacher or student", 400);
  }
  if (id === req.user.id) {
    throw new AppError("You cannot change your own role", 400);
  }
  const user = await updateUserRole(id, role);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json({ message: "Role updated", user });
}

export async function removeUser(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  if (id === req.user.id) {
    throw new AppError("You cannot remove your own account", 400);
  }
  const files = await findUserFiles(id); // avatar and frame images
  const deleted = await deleteUserById(id);
  if (!deleted) {
    throw new AppError("User not found", 404);
  }
  await Promise.all(files.map(deleteUpload));
  res.json({ message: "User removed" });
}
