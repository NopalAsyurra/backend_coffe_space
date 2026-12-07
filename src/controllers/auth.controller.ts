import { Request, Response } from "express";
import { registerUser, loginUser } from "../services/auth.service";
import { validateLogin, validateRegister } from "../validators/auth.validator";
import { asyncHandler } from "../utils/asyncHandler";
import { success, failure } from "../utils/response";
export const register = asyncHandler(async (req: Request, res: Response) => {
  const error = validateRegister(req.body); if (error) return failure(res, error);
  const data = await registerUser(req.body.name, req.body.email, req.body.password, req.body.phone);
  return success(res, "Akun berhasil dibuat", data, 201);
});
export const login = asyncHandler(async (req: Request, res: Response) => {
  const error = validateLogin(req.body); if (error) return failure(res, error);
  const data = await loginUser(req.body.email, req.body.password);
  return success(res, "Login berhasil", data);
});
