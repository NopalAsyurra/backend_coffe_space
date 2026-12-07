import { Router } from "express";
import { authMiddleware, allowRoles } from "../middlewares/auth.middleware";
import { getProfile, updateProfile, listCustomers } from "../controllers/user.controller";
const router = Router();
router.get("/", authMiddleware, getProfile);
router.put("/", authMiddleware, updateProfile);
router.get("/customers", authMiddleware, allowRoles("admin"), listCustomers);
export default router;
