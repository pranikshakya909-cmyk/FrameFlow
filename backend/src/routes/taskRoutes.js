import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import { editTask, removeTask } from "../controllers/projectController.js";

const router = Router();
router.use(protect);

router.put("/:id", editTask);
router.delete("/:id", removeTask);

export default router;
