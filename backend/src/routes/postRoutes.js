import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import { uploadMedia } from "../middleware/upload.js";
import { changeVisibility, create, getPost, listPosts, remove, update } from "../controllers/postController.js";
import { addComment, listComments } from "../controllers/commentController.js";

const router = Router();

// Every post route needs a logged-in user. Ownership/role checks live in the controller.
router.use(protect);

router.get("/", listPosts);
router.get("/:id", getPost);
router.post("/", uploadMedia("image"), create);
router.put("/:id", uploadMedia("image"), update);
router.delete("/:id", remove);
router.patch("/:id/visibility", changeVisibility);

// Comments that belong to a frame
router.get("/:id/comments", listComments);
router.post("/:id/comments", addComment);

export default router;
