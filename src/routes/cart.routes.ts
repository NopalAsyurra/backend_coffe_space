
import { Router } from "express";
import { authMiddleware, allowRoles } from "../middlewares/auth.middleware";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart
} from "../controllers/cart.controller";

const router = Router();

router.use(authMiddleware, allowRoles("admin", "customers"));

router.get("/", getCart);
router.post("/", addToCart);
router.put("/:id", updateCartItem);
router.delete("/:id", removeFromCart);

export default router;
