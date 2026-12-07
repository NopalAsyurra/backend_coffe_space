import { Request, Response } from "express";
import pool from "../config/database";
import { asyncHandler } from "../utils/asyncHandler";
import { success, failure } from "../utils/response";
export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const [rows] = await pool.query("SELECT id,name,email,phone,address,role,created_at FROM users WHERE id=?", [req.user!.id]);
  return success(res, "Profil berhasil diambil", (rows as any[])[0]);
});
export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const { name, phone = "", address = "" } = req.body;
  if (!name?.trim()) return failure(res, "Nama wajib diisi");
  await pool.query("UPDATE users SET name=?,phone=?,address=? WHERE id=?", [name.trim(), phone, address, req.user!.id]);
  return success(res, "Profil berhasil diperbarui");
});
export const listCustomers = asyncHandler(async (_req: Request, res: Response) => {
  const [rows] = await pool.query("SELECT id,name,email,phone,address,created_at FROM users WHERE role='customer' ORDER BY created_at DESC");
  return success(res, "Data pelanggan berhasil diambil", rows);
});


export const updateUserRole = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    const { role } = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID pengguna tidak valid"
      });
    }

    if (!["admin", "customer"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role harus admin atau customer"
      });
    }

    const [result]: any = await pool.query(
      "UPDATE users SET role = ? WHERE id = ?",
      [role, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Pengguna tidak ditemukan"
      });
    }

    return res.json({
      success: true,
      message: "Role pengguna berhasil diperbarui"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui role"
    });
  }
};
