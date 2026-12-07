
import { Request, Response } from "express";
import pool from "../config/database";
import { asyncHandler } from "../utils/asyncHandler";
import { success, failure } from "../utils/response";

// Membuat atau mengambil keranjang milik pengguna
async function getOrCreateCart(userId: number) {
  await pool.query(
    `INSERT INTO carts (user_id)
     VALUES (?)
     ON DUPLICATE KEY UPDATE cart_id = LAST_INSERT_ID(cart_id)`,
    [userId]
  );

  const [rows] = await pool.query(
    "SELECT cart_id FROM carts WHERE user_id = ?",
    [userId]
  );

  return (rows as any[])[0].cart_id;
}

// Melihat isi keranjang
export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cartId = await getOrCreateCart(req.user!.id);

  const [items] = await pool.query(
    `SELECT
       ci.cart_item_id,
       ci.product_id,
       p.product_name,
       p.image_url,
       p.price,
       p.stock,
       ci.quantity,
       (p.price * ci.quantity) AS subtotal
     FROM cart_items ci
     JOIN products p ON p.product_id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.created_at DESC`,
    [cartId]
  );

  const cartItems = items as any[];
  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.subtotal),
    0
  );

  return success(res, "Keranjang berhasil diambil", {
    items: cartItems,
    total
  });
});

// Menambahkan produk ke keranjang
export const addToCart = asyncHandler(async (req: Request, res: Response) => {
  const productId = Number(req.body.product_id);
  const quantity = Number(req.body.quantity ?? 1);

  if (
    !Number.isInteger(productId) ||
    productId < 1 ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    return failure(res, "Produk atau jumlah tidak valid");
  }

  const cartId = await getOrCreateCart(req.user!.id);

  const [products] = await pool.query(
    "SELECT product_id, stock FROM products WHERE product_id = ?",
    [productId]
  );

  const product = (products as any[])[0];

  if (!product) {
    return failure(res, "Produk tidak ditemukan", 404);
  }

  const [existingItems] = await pool.query(
    `SELECT cart_item_id, quantity
     FROM cart_items
     WHERE cart_id = ? AND product_id = ?`,
    [cartId, productId]
  );

  const existing = (existingItems as any[])[0];
  const newQuantity = existing
    ? Number(existing.quantity) + quantity
    : quantity;

  if (newQuantity > Number(product.stock)) {
    return failure(res, "Jumlah melebihi stok produk");
  }

  if (existing) {
    await pool.query(
      "UPDATE cart_items SET quantity = ? WHERE cart_item_id = ?",
      [newQuantity, existing.cart_item_id]
    );
  } else {
    await pool.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES (?, ?, ?)`,
      [cartId, productId, quantity]
    );
  }

  return success(res, "Produk berhasil ditambahkan ke keranjang");
});

// Mengubah jumlah produk
export const updateCartItem = asyncHandler(async (req: Request, res: Response) => {
  const cartItemId = Number(req.params.id);
  const quantity = Number(req.body.quantity);

  if (
    !Number.isInteger(cartItemId) ||
    cartItemId < 1 ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    return failure(res, "ID item atau jumlah tidak valid");
  }

  const cartId = await getOrCreateCart(req.user!.id);

  const [rows] = await pool.query(
    `SELECT ci.cart_item_id, p.stock
     FROM cart_items ci
     JOIN products p ON p.product_id = ci.product_id
     WHERE ci.cart_item_id = ? AND ci.cart_id = ?`,
    [cartItemId, cartId]
  );

  const item = (rows as any[])[0];

  if (!item) {
    return failure(res, "Item keranjang tidak ditemukan", 404);
  }

  if (quantity > Number(item.stock)) {
    return failure(res, "Jumlah melebihi stok produk");
  }

  await pool.query(
    "UPDATE cart_items SET quantity = ? WHERE cart_item_id = ?",
    [quantity, cartItemId]
  );

  return success(res, "Jumlah produk berhasil diperbarui");
});

// Menghapus produk dari keranjang
export const removeFromCart = asyncHandler(async (req: Request, res: Response) => {
  const cartItemId = Number(req.params.id);
  const cartId = await getOrCreateCart(req.user!.id);

  const [result]: any = await pool.query(
    `DELETE FROM cart_items
     WHERE cart_item_id = ? AND cart_id = ?`,
    [cartItemId, cartId]
  );

  if (!result.affectedRows) {
    return failure(res, "Item keranjang tidak ditemukan", 404);
  }

  return success(res, "Produk berhasil dihapus dari keranjang");
});
