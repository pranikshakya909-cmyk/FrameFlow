import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createPostsTable } from "../models/postModel.js";
export async function initDb() {
await ensureDatabase();
await testConnection();
await createUsersTable();
await createPostsTable();
}