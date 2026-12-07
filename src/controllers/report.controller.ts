import { Request, Response } from "express";
import pool from "../config/database";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";

export const dashboard = asyncHandler(async (_req: Request, res: Response) => {
  const [[sales]]: any = await pool.query(
    "SELECT COALESCE(SUM(total_price),0) total_sales, COUNT(*) total_orders FROM orders WHERE order_status<>'cancelled'"
  );
  const [[customers]]: any = await pool.query(
    "SELECT COUNT(*) total_customers FROM users WHERE role='customer'"
  );
  const [[products]]: any = await pool.query(
    "SELECT COUNT(*) total_products, COALESCE(SUM(stock),0) total_stock FROM products"
  );
  const [recent] = await pool.query(
    `SELECT o.order_id, o.total_price, o.order_status,
            o.created_at, u.name customer_name
     FROM orders o JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC LIMIT 5`
  );
  return success(res, "Dashboard berhasil diambil", { ...sales, ...customers, ...products, recent });
});

export const salesReport = asyncHandler(async (_req: Request, res: Response) => {
  const [daily] = await pool.query(
    `SELECT DATE(created_at) date, COUNT(*) transactions, COALESCE(SUM(total_price),0) revenue
     FROM orders WHERE order_status<>'cancelled'
     GROUP BY DATE(created_at) ORDER BY date DESC LIMIT 30`
  );
  const [[summary]]: any = await pool.query(
    "SELECT COUNT(*) transactions, COALESCE(SUM(total_price),0) revenue FROM orders WHERE order_status<>'cancelled'"
  );
  return success(res, "Laporan penjualan berhasil diambil", { summary, daily });
});