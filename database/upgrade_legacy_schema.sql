ALTER TABLE categories
  RENAME COLUMN id TO category_id;

ALTER TABLE products
  RENAME COLUMN id TO product_id,
  RENAME COLUMN name TO product_name;

ALTER TABLE orders
  RENAME COLUMN id TO order_id,
  RENAME COLUMN total TO total_price;

ALTER TABLE orders
  MODIFY COLUMN status VARCHAR(24) NOT NULL DEFAULT 'Menunggu';

UPDATE orders
SET status = CASE status
  WHEN 'Menunggu' THEN 'pending'
  WHEN 'Dikonfirmasi' THEN 'processing'
  WHEN 'Diproses' THEN 'processing'
  WHEN 'Siap Diambil' THEN 'ready'
  WHEN 'Selesai' THEN 'completed'
  WHEN 'Dibatalkan' THEN 'cancelled'
  ELSE status
END;

ALTER TABLE orders
  CHANGE COLUMN status order_status
  ENUM('pending','processing','ready','completed','cancelled')
  NOT NULL DEFAULT 'pending';

RENAME TABLE order_items TO order_details;

ALTER TABLE order_details
  RENAME COLUMN id TO order_detail_id,
  RENAME COLUMN unit_price TO price,
  ADD COLUMN subtotal DECIMAL(12,2) NULL,
  MODIFY COLUMN product_name VARCHAR(120) NULL;

UPDATE order_details
SET subtotal = quantity * price;

ALTER TABLE order_details
  MODIFY COLUMN subtotal DECIMAL(12,2) NOT NULL;

CREATE TABLE IF NOT EXISTS carts (
 cart_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cart_items (
 cart_item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 cart_id BIGINT UNSIGNED NOT NULL,
 product_id BIGINT UNSIGNED NOT NULL,
 quantity INT UNSIGNED NOT NULL DEFAULT 1,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_cart_product (cart_id, product_id),
 FOREIGN KEY(cart_id) REFERENCES carts(cart_id) ON DELETE CASCADE,
 FOREIGN KEY(product_id) REFERENCES products(product_id) ON UPDATE CASCADE ON DELETE CASCADE
);
