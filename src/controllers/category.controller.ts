import { Request, Response } from "express";
import pool from "../config/database";
import { asyncHandler } from "../utils/asyncHandler";
import { success, failure } from "../utils/response";
export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  const [rows] = await pool.query("SELECT *, name AS category_name FROM categories ORDER BY name");
  return success(res, "Kategori berhasil diambil", rows);
});
export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const { name, description = "" } = req.body;
  if (!name?.trim()) return failure(res, "Nama kategori wajib diisi");
  const [r]: any = await pool.query("INSERT INTO categories(name,description) VALUES(?,?)", [name.trim(), description]);
  return success(res, "Kategori ditambahkan", {
  category_id: r.insertId
}, 201);
});



export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const { name, description = "" } = req.body;

  if (!name?.trim()) return failure(res, "Nama kategori wajib diisi");

  const [r]: any = await pool.query(
    "UPDATE categories SET name=?, description=? WHERE category_id=?",
    [name.trim(), description, req.params.id]
  );

  if (!r.affectedRows) return failure(res, "Kategori tidak ditemukan", 404);

  return success(res, "Kategori diperbarui");
});



export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const [r]: any = await pool.query(
    "DELETE FROM categories WHERE category_id=?",
    [req.params.id]
  );

  if (!r.affectedRows) return failure(res, "Kategori tidak ditemukan", 404);

  return success(res, "Kategori dihapus");
});