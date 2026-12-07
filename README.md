# COFFE SPACE - Backend (TypeScript)

Backend REST API untuk aplikasi UMKM COFFE SPACE. Struktur folder dibuat mengikuti struktur yang diminta:
- `controllers/` proses request tiap fitur
- `middlewares/` autentikasi, role, dan upload
- `routes/` endpoint API
- `services/` logika autentikasi
- `utils/` response dan async handler
- `validators/` validasi input

## Teknologi
Node.js, Express.js, TypeScript, MySQL, JWT, bcrypt, Multer.

## Menjalankan
1. Install Node.js LTS dan MySQL.
2. Buat database `coffe_space`, lalu import `database/coffe_space.sql` melalui phpMyAdmin atau MySQL Workbench.
3. Salin `.env.example` menjadi `.env`, lalu isi DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, dan JWT_SECRET.
4. Jalankan:
   ```bash
   npm install
   npm run dev
   ```
5. Cek `http://localhost:3000/api/health`.

## Membuat akun admin
Daftar akun melalui aplikasi sebagai customer terlebih dahulu. Setelah itu jalankan SQL:
```sql
UPDATE users SET role='admin' WHERE email='email-admin@example.com';
```
Keluar lalu login kembali agar token memuat role admin.

## Endpoint utama
| Method | Endpoint | Akses |
|---|---|---|
| POST | `/api/auth/register` | Publik |
| POST | `/api/auth/login` | Publik |
| GET/PUT | `/api/profile` | Login |
| GET/POST/PUT/DELETE | `/api/categories` | GET publik, sisanya admin |
| GET/POST/PUT/DELETE | `/api/products` | GET publik, sisanya admin |
| GET | `/api/cart` | Customer |
| POST | `/api/orders` | Customer |
| GET | `/api/orders/mine` | Customer |
| GET | `/api/orders` | Admin |
| PATCH | `/api/orders/:id/status` | Admin |
| GET | `/api/admin/dashboard` | Admin |
| GET | `/api/admin/reports` | Admin |
| GET | `/api/admin/customers` | Admin |

Header endpoint privat: `Authorization: Bearer TOKEN`.
Upload foto produk: field multipart bernama `image`, maksimal 3 MB, JPG/PNG/WEBP.

Catatan: endpoint cart memberi informasi bahwa keranjang dikelola di Flutter; data pesanan, harga, dan stok tetap divalidasi backend saat checkout.
