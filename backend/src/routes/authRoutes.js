import { Router } from "express";
import { register, login, adminLogin, me, logout } from "../controllers/authController.js";
import { protect } from "../middleware/authmiddleware.js";
import { uploadImage } from "../middleware/upload.js";

const router = Router();

router.post("/register", uploadImage("avatar"), register);
router.post("/login", login);
router.post("/admin/login", adminLogin);
router.get("/me", protect, me);
router.post("/logout", protect, logout);

export default router;
