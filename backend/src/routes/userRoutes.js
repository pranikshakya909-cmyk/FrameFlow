import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import { authorize, ROLES } from "../middleware/roleMiddleware.js";
import { changeRole, listUsers, removeUser } from "../controllers/userController.js";

const router = Router();

// Admin only: see all users and change their roles.
router.use(protect, authorize(ROLES.ADMIN));

router.get("/", listUsers);
router.patch("/:id/role", changeRole);
router.delete("/:id", removeUser);

export default router;
