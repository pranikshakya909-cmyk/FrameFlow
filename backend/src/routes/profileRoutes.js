import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import { uploadImage } from "../middleware/upload.js";
import { changeMyPassword, updateMyProfile } from "../controllers/profileController.js";

const router = Router();

router.use(protect);

router.put("/", uploadImage("avatar"), updateMyProfile);
router.put("/password", changeMyPassword);

export default router;
