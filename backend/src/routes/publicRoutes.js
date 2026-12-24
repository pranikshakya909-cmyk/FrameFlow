import { Router } from "express";
import { publicFrame, publicPortfolio } from "../controllers/portfolioController.js";

// No `protect` here on purpose: visitors can browse public work without an account.
const router = Router();

router.get("/portfolio", publicPortfolio);
router.get("/portfolio/:id", publicFrame);

export default router;
