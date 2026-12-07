export function validateRegister(body: any): string | null {
  if (!body.name?.trim()) return "Nama wajib diisi";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email || "")) return "Email tidak valid";
  if (!body.password || body.password.length < 6) return "Password minimal 6 karakter";
  return null;
}
export function validateLogin(body: any): string | null {
  if (!body.email || !body.password) return "Email dan password wajib diisi";
  return null;
}
