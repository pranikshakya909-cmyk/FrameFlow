import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import {
  create,
  getPost,
  listPosts,
  remove,
  update,
} from "../controllers/postController.js";

const router = Router();

// Every post route needs a logged-in user. Ownership/role checks live in the controller.
router.use(protect);

router.get("/", listPosts);
router.get("/:id", getPost);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", remove);

export default router;
