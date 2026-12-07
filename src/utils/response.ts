import { Response } from "express";
export const success = (res: Response, message: string, data?: unknown, status = 200) =>
  res.status(status).json({ success: true, message, ...(data === undefined ? {} : { data }) });
export const failure = (res: Response, message: string, status = 400) =>
  res.status(status).json({ success: false, message });
