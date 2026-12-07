import { Router } from "express";
import { authMiddleware, allowRoles } from "../middlewares/auth.middleware";
import { getCategories, createCategory, updateCategory, deleteCategory } from "../controllers/category.controller";
const router = Router();
router.get("/", getCategories);
router.post("/", authMiddleware, allowRoles("admin"), createCategory);
router.put("/:id", authMiddleware, allowRoles("admin"), updateCategory);
router.delete("/:id", authMiddleware, allowRoles("admin"), deleteCategory);
export default router;
