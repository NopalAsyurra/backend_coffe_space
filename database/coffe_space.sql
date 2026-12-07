CREATE DATABASE IF NOT EXISTS coffe_space CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE coffe_space;

CREATE TABLE users (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(100) NOT NULL,
 email VARCHAR(150) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL,
 phone VARCHAR(25) NULL,
 address TEXT NULL,
 role ENUM('admin','customer') NOT NULL DEFAULT 'customer',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
 category_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(80) NOT NULL UNIQUE,
 description TEXT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
 product_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 category_id BIGINT UNSIGNED NOT NULL,
 product_name VARCHAR(120) NOT NULL,
 description TEXT NULL,
 price DECIMAL(12,2) NOT NULL,
 stock INT NOT NULL DEFAULT 0,
 image_url VARCHAR(255) NULL,
 is_favorite TINYINT(1) NOT NULL DEFAULT 0,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY(category_id) REFERENCES categories(category_id) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE orders (
 order_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 total_price DECIMAL(12,2) NOT NULL,
 payment_method ENUM('cash','transfer') NOT NULL,
 order_status ENUM('pending','processing','ready','completed','cancelled') NOT NULL DEFAULT 'pending',
 notes TEXT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE order_details (
 order_detail_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 order_id BIGINT UNSIGNED NOT NULL,
 product_id BIGINT UNSIGNED NOT NULL,
 product_name VARCHAR(120) NULL,
 quantity INT NOT NULL,
 price DECIMAL(12,2) NOT NULL,
 subtotal DECIMAL(12,2) NOT NULL,
 FOREIGN KEY(order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
 FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE RESTRICT
);

CREATE TABLE carts (
 cart_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE cart_items (
 cart_item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 cart_id BIGINT UNSIGNED NOT NULL,
 product_id BIGINT UNSIGNED NOT NULL,
 quantity INT UNSIGNED NOT NULL DEFAULT 1,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_cart_product (cart_id, product_id),
 FOREIGN KEY(cart_id) REFERENCES carts(cart_id) ON DELETE CASCADE,
 FOREIGN KEY(product_id) REFERENCES products(product_id) ON UPDATE CASCADE ON DELETE CASCADE
);

INSERT INTO categories(name,description) VALUES
('Coffee','Menu berbahan dasar kopi'),('Non Coffee','Minuman tanpa kopi'),('Snack','Makanan pendamping kopi');

INSERT INTO products(category_id,product_name,description,price,stock,is_favorite) VALUES
(1,'Cafe Latte','Espresso dengan susu creamy dan lembut',22000,30,1),
(1,'Americano','Espresso dengan air, rasa kopi yang kuat',18000,25,1),
(1,'Caramel Macchiato','Espresso, susu, dan sirup karamel',26000,18,1),
(2,'Chocolate','Minuman cokelat creamy',20000,20,0),
(2,'Matcha Latte','Teh matcha dengan susu',24000,15,0),
(3,'Croissant','Pastry renyah untuk teman ngopi',16000,12,0);
