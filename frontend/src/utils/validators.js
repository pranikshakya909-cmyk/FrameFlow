const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CATEGORIES = ["photography", "film", "other"];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB, same as the backend
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

// Returns an error message, or "" when the file is fine. The backend checks again.
export function checkImageFile(file) {
  if (!file) return "";
  if (!IMAGE_TYPES.includes(file.type)) return "Choose a JPG, PNG, GIF or WEBP image";
  if (file.size > MAX_IMAGE_SIZE) return "Image is too large. The limit is 5 MB";
  return "";
}

export const VISIBILITIES = ["private", "shared", "public"];
export const MAX_VIDEO_SIZE = 80 * 1024 * 1024; // 80 MB, same as the backend
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];

export const isVideoFile = (file) => Boolean(file) && VIDEO_TYPES.includes(file.type);

// Frames accept a picture (up to 5 MB) or a video (up to 80 MB).
export function checkMediaFile(file) {
  if (!file) return "";
  if (isVideoFile(file)) return file.size > MAX_VIDEO_SIZE ? "Video is too large. The limit is 80 MB" : "";
  return checkImageFile(file).replace("Choose a JPG, PNG, GIF or WEBP image", "Choose an image (JPG, PNG, GIF, WEBP) or a video (MP4, MOV, WEBM)");
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "Email is required";
  else if (!EMAIL_REGEX.test(email.trim())) errors.email = "Enter a valid email address";
  if (!password) errors.password = "Password is required";
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword, acceptTerms, avatar }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Name must be at least 2 characters";
  if (!email.trim()) errors.email = "Email is required";
  else if (!EMAIL_REGEX.test(email.trim())) errors.email = "Enter a valid email address";
  if (password.length < 8) errors.password = "Password must be at least 8 characters";
  else if (password.length > 72) errors.password = "Password must be at most 72 characters";
  if (confirmPassword !== password) errors.confirmPassword = "Passwords do not match";
  if (!acceptTerms) errors.acceptTerms = "You must accept the terms to continue";
  if (!avatar) errors.avatar = "A profile picture is required";
  else if (checkImageFile(avatar)) errors.avatar = checkImageFile(avatar);
  return errors;
}

export function validateFrame({ title, caption, image, imageRequired }) {
  const errors = {};
  if (title.trim().length < 3) errors.title = "Title must be at least 3 characters";
  else if (title.trim().length > 120) errors.title = "Title must be at most 120 characters";
  if (caption.length > 1000) errors.caption = "Caption must be at most 1000 characters";
  if (!image && imageRequired) errors.image = "Choose an image or a video to upload";
  else if (checkMediaFile(image)) errors.image = checkMediaFile(image);
  return errors;
}

export function validateComment(body) {
  if (!body.trim()) return "Comment cannot be empty";
  if (body.trim().length > 500) return "Comment must be at most 500 characters";
  return "";
}

export function validateProfile({ name, bio, avatar }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Name must be at least 2 characters";
  else if (name.trim().length > 100) errors.name = "Name must be at most 100 characters";
  if (bio.length > 300) errors.bio = "Bio must be at most 300 characters";
  if (checkImageFile(avatar)) errors.avatar = checkImageFile(avatar);
  return errors;
}

export function validatePasswordChange({ currentPassword, newPassword, confirm }) {
  const errors = {};
  if (!currentPassword) errors.currentPassword = "Enter your current password";
  if (newPassword.length < 8) errors.newPassword = "New password must be at least 8 characters";
  else if (newPassword.length > 72) errors.newPassword = "New password must be at most 72 characters";
  else if (newPassword === currentPassword) errors.newPassword = "Choose a different password";
  if (confirm !== newPassword) errors.confirm = "Passwords do not match";
  return errors;
}

export function validateChallenge({ title, description, deadline, cover }) {
  const errors = {};
  if (title.trim().length < 3) errors.title = "Title must be at least 3 characters";
  else if (title.trim().length > 100) errors.title = "Title must be at most 100 characters";
  if (description.length > 2000) errors.description = "Description must be at most 2000 characters";
  if (deadline && Number.isNaN(Date.parse(deadline))) errors.deadline = "Enter a valid date";
  if (checkImageFile(cover)) errors.cover = checkImageFile(cover);
  return errors;
}

export function validateProject({ title, description, clientName, deadline }) {
  const errors = {};
  if (title.trim().length < 3) errors.title = "Title must be at least 3 characters";
  else if (title.trim().length > 120) errors.title = "Title must be at most 120 characters";
  if (description.length > 2000) errors.description = "Description must be at most 2000 characters";
  if (clientName.length > 100) errors.clientName = "Client name must be at most 100 characters";
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) errors.deadline = "Pick a valid date";
  return errors;
}

export function validateTask(title) {
  if (title.trim().length < 2) return "Task title must be at least 2 characters";
  if (title.trim().length > 120) return "Task title must be at most 120 characters";
  return "";
}
