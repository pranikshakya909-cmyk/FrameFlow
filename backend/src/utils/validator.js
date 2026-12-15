const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

const CATEGORIES = ["photography", "film", "other"];

// Returns { error } or { value } with trimmed, safe values.
export function validatePost(body) {
  const { title, caption = "", imageUrl = "", category = "photography" } = body ?? {};
  if (typeof title !== "string" || title.trim().length < 3) {
    return { error: "Title must be at least 3 characters" };
  }
  if (title.trim().length > 120) {
    return { error: "Title must be at most 120 characters" };
  }
  if (typeof caption !== "string" || caption.length > 1000) {
    return { error: "Caption must be at most 1000 characters" };
  }
  if (typeof imageUrl !== "string" || imageUrl.length > 500) {
    return { error: "Image link is too long" };
  }
  if (imageUrl.trim() && !/^https?:\/\/\S+$/i.test(imageUrl.trim())) {
    return { error: "Image link must start with http:// or https://" };
  }
  if (!CATEGORIES.includes(category)) {
    return { error: "Category must be photography, film or other" };
  }
  return {
    value: {
      title: title.trim(),
      caption: caption.trim(),
      imageUrl: imageUrl.trim(),
      category,
    },
  };
}

