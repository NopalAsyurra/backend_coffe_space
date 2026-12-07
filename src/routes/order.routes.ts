import { Router } from "express";
import { authMiddleware, allowRoles } from "../middlewares/auth.middleware";
import { createOrder, getMyOrders, getAllOrders, updateOrderStatus } from "../controllers/order.controller";
const router = Router();
router.post("/", authMiddleware, allowRoles("customer"), createOrder);
router.get("/mine", authMiddleware, allowRoles("customer"), getMyOrders);
router.get("/", authMiddleware, allowRoles("admin"), getAllOrders);
router.patch("/:id/status", authMiddleware, allowRoles("admin"), updateOrderStatus);
export default router;
