import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import { authorize, ROLES } from "../middleware/roleMiddleware.js";
import { listActivity, listNotifications, readAll } from "../controllers/notificationController.js";

const router = Router();
// protect is added per route (not router.use) because this router is mounted at /api,
// and a blanket protect would turn unknown /api paths into 401 instead of 404.
router.get("/notifications", protect, listNotifications);
router.patch("/notifications/read", protect, readAll);
router.get("/activity", protect, authorize(ROLES.ADMIN), listActivity);

export default router;
