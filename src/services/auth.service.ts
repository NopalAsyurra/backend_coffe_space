
import pool from "../config/database";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ResultSetHeader, RowDataPacket } from "mysql2";

export async function registerUser(
  name: string,
  email: string,
  password: string,
  phone?: string
) {
  const cleanEmail = email.toLowerCase().trim();

  const [found] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM users WHERE email = ?",
    [cleanEmail]
  );

  if (found.length) {
    throw Object.assign(new Error("Email sudah digunakan"), {
      status: 409,
    });
  }

  const hash = await bcrypt.hash(password, 12);

  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, 'customer')",
    [name.trim(), cleanEmail, hash, phone?.trim() || null]
  );

  return { id: result.insertId };
}

export async function loginUser(email: string, password: string) {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM users WHERE email = ?",
    [email.toLowerCase().trim()]
  );

  if (
    !rows.length ||
    !(await bcrypt.compare(password, rows[0].password_hash))
  ) {
    throw Object.assign(new Error("Email atau password salah"), {
      status: 401,
    });
  }

  const user = rows[0];

  const token = jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: "7d" }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
}
