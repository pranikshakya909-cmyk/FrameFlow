import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AppError } from "./AppError.js";

const here = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_ROOT = path.resolve(here, "../../uploads");

// Folders inside /uploads. Each kind of file gets its own folder.
export const FOLDERS = ["avatars", "frames", "challenges"];

export async function ensureUploadFolders() {
  for (const folder of FOLDERS) {
    await fs.mkdir(path.join(UPLOAD_ROOT, folder), { recursive: true });
  }
}

// We check the first bytes of the file instead of trusting the file name or
// the Content-Type header, which the sender can fake.
function detectImageType(buffer) {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpg";
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "png";
  }
  if (buffer.subarray(0, 4).toString("ascii") === "GIF8") return "gif";
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

// Throws a 400 error if the uploaded file is not a real image.
export function assertImage(file) {
  if (!detectImageType(file.buffer)) {
    throw new AppError("Only JPG, PNG, GIF or WEBP images are allowed", 400);
  }
}

// Saves an image from memory to /uploads/<folder>/<random name> and returns its public path.
export async function saveImage(file, folder) {
  if (!FOLDERS.includes(folder)) {
    throw new Error(`Unknown upload folder: ${folder}`);
  }
  const type = detectImageType(file.buffer);
  if (!type) {
    throw new AppError("Only JPG, PNG, GIF or WEBP images are allowed", 400);
  }
  const name = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${type}`;
  await fs.writeFile(path.join(UPLOAD_ROOT, folder, name), file.buffer);
  return `/uploads/${folder}/${name}`;
}

// Deletes a file we saved earlier. Ignores external links and missing files.
export async function deleteUpload(publicPath) {
  if (typeof publicPath !== "string" || !publicPath.startsWith("/uploads/")) return;
  const target = path.resolve(UPLOAD_ROOT, publicPath.slice("/uploads/".length));
  // never delete anything outside the uploads folder
  if (!target.startsWith(UPLOAD_ROOT + path.sep)) return;
  try {
    await fs.unlink(target);
  } catch {
    // already gone, nothing to do
  }
}

// ---- Videos (Sprint 6) ----------------------------------------------------

// MP4 / MOV files have "ftyp" at byte 4. WEBM files start with the EBML marker.
function detectVideoType(buffer) {
  if (buffer.length < 16) return null;
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    return buffer.subarray(8, 12).toString("ascii") === "qt  " ? "mov" : "mp4";
  }
  if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
    return "webm";
  }
  return null;
}

// Saves a picture or a video from memory and tells the caller which one it was.
// Returns { url, mediaType } where mediaType is "image" or "video".
export async function saveMedia(file, folder) {
  if (!FOLDERS.includes(folder)) throw new Error(`Unknown upload folder: ${folder}`);
  const image = detectImageType(file.buffer);
  const video = image ? null : detectVideoType(file.buffer);
  const type = image ?? video;
  if (!type) {
    throw new AppError("Only JPG, PNG, GIF, WEBP images or MP4, MOV, WEBM videos are allowed", 400);
  }
  const name = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${type}`;
  await fs.writeFile(path.join(UPLOAD_ROOT, folder, name), file.buffer);
  return { url: `/uploads/${folder}/${name}`, mediaType: image ? "image" : "video" };
}

export function assertMedia(file) {
  if (!detectImageType(file.buffer) && !detectVideoType(file.buffer)) {
    throw new AppError("Only JPG, PNG, GIF, WEBP images or MP4, MOV, WEBM videos are allowed", 400);
  }
}
