
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import multer from "multer";

import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import categoryRoutes from "./routes/category.routes";
import productRoutes from "./routes/product.routes";
import cartRoutes from "./routes/cart.routes";
import orderRoutes from "./routes/order.routes";
import reportRoutes from "./routes/report.routes";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "COFFE SPACE API aktif"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", userRoutes);
app.use("/api/admin", reportRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

app.use((
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(err);

  const status =
    err.status ||
    (err.code === "ER_DUP_ENTRY"
      ? 409
      : err instanceof multer.MulterError
        ? 400
        : 500);

  res.status(status).json({
    success: false,
    message: err.message || "Terjadi kesalahan server"
  });
});

// Jalankan server lokal saja, jangan jalankan listen di Vercel.
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT || 3000);

  app.listen(port, () => {
    console.log(`COFFE SPACE API berjalan di port ${port}`);
  });
}

export default app;
