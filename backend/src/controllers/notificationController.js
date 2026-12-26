import { findActivity, findNotifications, markAllRead } from "../models/notificationModel.js";

// GET /api/notifications  -> { notifications, unread }
export async function listNotifications(req, res) {
  const notifications = await findNotifications(req.user.id);
  res.json({ notifications, unread: notifications.filter((n) => !n.is_read).length });
}

// PATCH /api/notifications/read   marks all of mine as read
export async function readAll(req, res) {
  await markAllRead(req.user.id);
  res.json({ message: "All notifications marked as read" });
}

// GET /api/activity  (admin only, see the routes)
export async function listActivity(req, res) {
  res.json({ activity: await findActivity({ limit: 200 }) });
}
