import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createChallengesTable } from "../models/challengeModel.js";
import { createProjectTables } from "../models/projectModel.js";
import { createNotificationTables } from "../models/notificationModel.js";
import { createPostsTable } from "../models/postModel.js";
import { createCommentsTable } from "../models/commentModel.js";
import { ensureUploadFolders } from "../utils/files.js";

// Order matters: tables that are referenced by others are created first.
export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createChallengesTable();
  await createProjectTables();
  await createPostsTable();
  await createCommentsTable();
  await createNotificationTables();
  await ensureUploadFolders();
}
