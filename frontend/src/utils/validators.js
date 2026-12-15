// Form checks that run in the browser before anything is sent to the backend.
// They match the rules in backend/src/utils/validator.js.
// Each function returns an object of errors. An empty object means "all good".

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword, acceptTerms }) {
  const errors = {};
  if (name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  if (!acceptTerms) {
    errors.acceptTerms = "You need to accept the Terms and Conditions";
  }
  return errors;
}

export const CATEGORIES = ["photography", "film", "other"];

// Same rules as the backend so people see errors before the request is sent.
export function validatePost({ title, caption, imageUrl }) {
  const errors = {};
  if (title.trim().length < 3) errors.title = "Title must be at least 3 characters";
  else if (title.trim().length > 120) errors.title = "Title must be at most 120 characters";
  if (caption.length > 1000) errors.caption = "Caption must be at most 1000 characters";
  if (imageUrl.trim() && !/^https?:\/\/\S+$/i.test(imageUrl.trim())) {
    errors.imageUrl = "Image link must start with http:// or https://";
  }
  return errors;
}
