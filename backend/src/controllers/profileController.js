import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validatePasswordChange, validateProfile } from "../utils/validator.js";
import { assertImage, deleteUpload, saveImage } from "../utils/files.js";
import { ROLES } from "../middleware/roleMiddleware.js";
import { findByIdWithHash, updatePasswordHash, updateProfile } from "../models/userModel.js";

// PUT /api/profile (multipart/form-data)
// Fields: name, bio, optional file `avatar`, optional removeAvatar=true (admin only).
// Users must always have a profile picture. For admins it is optional.
export async function updateMyProfile(req, res) {
  const current = req.user;
  const { error, value } = validateProfile(req.body, current);
  if (error) throw new AppError(error, 400);

  const isAdmin = current.role === ROLES.ADMIN;
  let avatarUrl = current.avatar_url;
  let newFile = null;

  if (req.file) {
    assertImage(req.file);
    newFile = req.file;
  } else if (req.body?.removeAvatar === "true") {
    if (!isAdmin) {
      throw new AppError("A profile picture is required. Upload a new one instead", 400);
    }
    avatarUrl = null;
  }
  if (!isAdmin && !avatarUrl && !newFile) {
    throw new AppError("Profile picture is required", 400);
  }

  if (newFile) avatarUrl = await saveImage(newFile, "avatars");
  const user = await updateProfile(current.id, { ...value, avatarUrl });
  if (avatarUrl !== current.avatar_url) await deleteUpload(current.avatar_url);
  res.json({ message: "Profile updated", user });
}

// PUT /api/profile/password  { currentPassword, newPassword }
export async function changeMyPassword(req, res) {
  const error = validatePasswordChange(req.body);
  if (error) throw new AppError(error, 400);
  const user = await findByIdWithHash(req.user.id);
  const matches = await bcrypt.compare(req.body.currentPassword, user.password_hash);
  if (!matches) throw new AppError("Current password is wrong", 400);
  await updatePasswordHash(user.id, await bcrypt.hash(req.body.newPassword, 10));
  res.json({ message: "Password changed" });
}
