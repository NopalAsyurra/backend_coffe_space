import { Request, Response } from "express";
import pool from "../config/database";
import cloudinary from "../config/cloudinary"; // pastikan path & export-nya sesuai
import { asyncHandler } from "../utils/asyncHandler";
import { success, failure } from "../utils/response";

const uploadToCloudinary = (buffer: Buffer, folder = "coffee-space/products"): Promise<string> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error("Gagal upload gambar ke Cloudinary"));
        }
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};

const withFullUrl = (req: Request, row: any) => ({
  ...row,
  image_url:
    row.image_url && !String(row.image_url).startsWith("http")
      ? `${req.protocol}://${req.get("host")}${row.image_url}`
      : row.image_url
});

export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  let sql = `
    SELECT p.*, c.name AS category_name
    FROM products p
    JOIN categories c ON c.category_id = p.category_id
    WHERE 1=1
  `;

  const values: any[] = [];

  if (req.query.category_id) {
    sql += " AND p.category_id=?";
    values.push(req.query.category_id);
  }

  if (req.query.search) {
    sql += " AND p.product_name LIKE ?";
    values.push(`%${req.query.search}%`);
  }

  sql += " ORDER BY p.created_at DESC";

  const [rows] = await pool.query(sql, values);
  return success(res, "Produk berhasil diambil", (rows as any[]).map((r) => withFullUrl(req, r)));
});

export const getProduct = asyncHandler(async (req: Request, res: Response) => {
  const [rows] = await pool.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     JOIN categories c ON c.category_id = p.category_id
     WHERE p.product_id=?`,
    [req.params.id]
  );

  if (!(rows as any[]).length) {
    return failure(res, "Produk tidak ditemukan", 404);
  }

  return success(res, "Detail produk berhasil diambil", withFullUrl(req, (rows as any[])[0]));
});

export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const { category_id, product_name, description = "", price, stock = 0 } = req.body;

  if (
    !category_id ||
    !product_name?.trim() ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0 ||
    !Number.isInteger(Number(stock)) ||
    Number(stock) < 0
  ) {
    return failure(res, "Data produk tidak valid");
  }

  const image_url = req.file ? await uploadToCloudinary(req.file.buffer) : null;

  const [r]: any = await pool.query(
    `INSERT INTO products
    (category_id, product_name, description, price, stock, image_url)
    VALUES (?, ?, ?, ?, ?, ?)`,
    [category_id, product_name.trim(), description, Number(price), Number(stock), image_url]
  );

  return success(res, "Produk berhasil ditambahkan", {
    product_id: r.insertId,
    image_url
  }, 201);
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const { category_id, product_name, description = "", price, stock = 0 } = req.body;

  if (
    !category_id ||
    !product_name?.trim() ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0 ||
    !Number.isInteger(Number(stock)) ||
    Number(stock) < 0
  ) {
    return failure(res, "Data produk tidak valid");
  }

  const [old] = await pool.query(
    "SELECT image_url FROM products WHERE product_id=?",
    [req.params.id]
  );

  if (!(old as any[]).length) {
    return failure(res, "Produk tidak ditemukan", 404);
  }

  const image_url = req.file
    ? await uploadToCloudinary(req.file.buffer)
    : (old as any[])[0].image_url;

  await pool.query(
    `UPDATE products
     SET category_id=?, product_name=?, description=?, price=?, stock=?, image_url=?
     WHERE product_id=?`,
    [
      category_id,
      product_name.trim(),
      description,
      Number(price),
      Number(stock),
      image_url,
      req.params.id
    ]
  );

  return success(res, "Produk diperbarui");
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  const [r]: any = await pool.query(
    "DELETE FROM products WHERE product_id=?",
    [req.params.id]
  );

  if (!r.affectedRows) {
    return failure(res, "Produk tidak ditemukan", 404);
  }

  return success(res, "Produk dihapus");
});