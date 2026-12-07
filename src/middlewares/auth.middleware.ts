import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
type TokenUser = { id: number; name: string; email: string; role: "admin" | "customer" };
export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ success: false, message: "Token tidak ditemukan" });
  try {
    req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET || "dev-secret") as TokenUser;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Token tidak valid atau kedaluwarsa" });
  }
}
export const allowRoles = (...roles: string[]) => (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ success: false, message: "Akses ditolak" });
  next();
};

