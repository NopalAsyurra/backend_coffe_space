import { Request, Response } from "express";
import pool from "../config/database";
import { asyncHandler } from "../utils/asyncHandler";
import { success, failure } from "../utils/response";



export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const { items, payment_method } = req.body;

  if (
    !Array.isArray(items) ||
    !items.length ||
    !["cash", "transfer"].includes(payment_method)
  ) {
    return failure(res, "Keranjang atau metode pembayaran tidak valid");
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    let total = 0;
    const lines: any[] = [];

    for (const item of items) {
      const qty = Number(item.quantity);

      if (!Number.isInteger(qty) || qty < 1) {
        throw new Error("Jumlah produk tidak valid");
      }

      const [rows] = await conn.query(
        `SELECT product_id, product_name, price, stock
         FROM products
         WHERE product_id = ?
         FOR UPDATE`,
        [item.product_id]
      );

      const product = (rows as any[])[0];

      if (!product || product.stock < qty) {
        throw new Error("Stok produk tidak mencukupi");
      }

      const subtotal = Number(product.price) * qty;
      total += subtotal;

      lines.push({
        product_id: product.product_id,
        quantity: qty,
        price: Number(product.price),
        subtotal
      });
    }

    const [order]: any = await conn.query(
      `INSERT INTO orders (user_id, total_price, payment_method)
       VALUES (?, ?, ?)`,
      [req.user!.id, total, payment_method]
    );

    for (const item of lines) {
      await conn.query(
        `INSERT INTO order_details
         (order_id, product_id, quantity, price, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [
          order.insertId,
          item.product_id,
          item.quantity,
          item.price,
          item.subtotal
        ]
      );

      await conn.query(
        "UPDATE products SET stock = stock - ? WHERE product_id = ?",
        [item.quantity, item.product_id]
      );
    }

    await conn.commit();

    return success(
      res,
      "Pesanan berhasil dibuat",
      {
        order_id: order.insertId,
        total_price: total
      },
      201
    );

  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
});





export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  const [orders] = await pool.query(
    `SELECT * FROM orders
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    [req.user!.id]
  );

  for (const order of orders as any[]) {
    const [items] = await pool.query(
      `SELECT od.*, p.product_name, p.image_url
       FROM order_details od
       JOIN products p ON p.product_id = od.product_id
       WHERE od.order_id = ?`,
      [order.order_id]
    );

    order.items = items;
  }

  return success(res, "Riwayat pesanan berhasil diambil", orders);
});




export const getAllOrders = asyncHandler(async (_req: Request, res: Response) => {
  const [orders] = await pool.query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC`
  );

  for (const order of orders as any[]) {
    const [items] = await pool.query(
      `SELECT od.*, p.product_name, p.image_url
       FROM order_details od
       JOIN products p ON p.product_id = od.product_id
       WHERE od.order_id = ?`,
      [order.order_id]
    );

    order.items = items;
  }

  return success(res, "Semua pesanan berhasil diambil", orders);
});



export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const allowed = [
    "pending",
    "processing",
    "ready",
    "completed",
    "cancelled"
  ];

  if (!allowed.includes(req.body.status)) {
    return failure(res, "Status pesanan tidak dikenal");
  }

  const [r]: any = await pool.query(
    "UPDATE orders SET order_status=? WHERE order_id=?",
    [req.body.status, req.params.id]
  );

  if (!r.affectedRows) {
    return failure(res, "Pesanan tidak ditemukan", 404);
  }

  return success(res, "Status pesanan diperbarui");
});
