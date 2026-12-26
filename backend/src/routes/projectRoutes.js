import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import {
  addTask,
  changeStatus,
  create,
  getProject,
  listDeadlines,
  listProjects,
  remove,
  update,
} from "../controllers/projectController.js";

const router = Router();
router.use(protect);

router.get("/", listProjects);
router.get("/deadlines", listDeadlines);
router.post("/", create);
router.get("/:id", getProject);
router.put("/:id", update);
router.delete("/:id", remove);
router.patch("/:id/status", changeStatus);
router.post("/:id/tasks", addTask);

export default router;
