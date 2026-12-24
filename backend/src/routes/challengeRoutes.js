import { Router } from "express";
import { protect } from "../middleware/authmiddleware.js";
import { authorize, ROLES } from "../middleware/roleMiddleware.js";
import { uploadImage } from "../middleware/upload.js";
import {
  create,
  getChallenge,
  listChallenges,
  remove,
  update,
} from "../controllers/challengeController.js";

const router = Router();

router.use(protect);

// Everyone logged in
router.get("/", listChallenges);
router.get("/:id", getChallenge);

// Admin only
router.post("/", authorize(ROLES.ADMIN), uploadImage("cover"), create);
router.put("/:id", authorize(ROLES.ADMIN), uploadImage("cover"), update);
router.delete("/:id", authorize(ROLES.ADMIN), remove);

export default router;
