import { Router } from "express";
import { register, login, adminLogin, me, logout } from "../controllers/authController.js";
import { protect } from "../middleware/authmiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/admin/login", adminLogin);
router.post("/logout", logout);
router.get("/me", protect, me);

export default router;