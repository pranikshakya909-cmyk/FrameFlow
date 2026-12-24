import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import { editComment, removeComment, resolveComment } from "../controllers/commentController.js";

const router = Router();

router.use(protect);

router.put("/:id", editComment);
router.delete("/:id", removeComment);
router.patch("/:id/resolve", resolveComment);

export default router;
