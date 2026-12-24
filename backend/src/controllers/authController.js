import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { createUser, findByEmail, findById } from "../models/userModel.js";
import { assertImage, deleteUpload, saveImage } from "../utils/files.js";

// Sent as multipart/form-data: name, email, password and the file field `avatar`.
// A profile picture is required for every new account.
export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  if (!req.file) {
    throw new AppError("Profile picture is required", 400);
  }
  assertImage(req.file);
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const avatarUrl = await saveImage(req.file, "avatars");
  try {
    const user = await createUser(name, email, passwordHash, avatarUrl);
    res.status(201).json({ message: "Registered successfully", user });
  } catch (err) {
    await deleteUpload(avatarUrl); // do not leave the picture behind if saving the user failed
    throw err;
  }
}

// Shared by the user login and the admin login.
// `isAllowed` decides which roles may use this login page.
async function loginWithRole(req, res, isAllowed, wrongPortalMessage) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }
  // Only said after the password is correct, so strangers cannot probe for admin emails.
  if (!isAllowed(user.role)) {
    throw new AppError(wrongPortalMessage, 403);
  }
  const token = signToken(user.id);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
    },
  });
}

// Normal users (student, teacher)
export function login(req, res) {
  return loginWithRole(
    req,
    res,
    (role) => role !== "admin",
    "Admin accounts must use the admin login page",
  );
}

// Admins only
export function adminLogin(req, res) {
  return loginWithRole(
    req,
    res,
    (role) => role === "admin",
    "This account is not an admin. Use the normal login page",
  );
}

export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  res.json({ user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
