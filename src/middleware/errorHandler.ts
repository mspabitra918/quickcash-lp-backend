import { NextFunction, Request, Response } from "express";
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  console.error(
    "Request failed:",
    err instanceof Error ? err.message : "Unknown error",
  );
  res
    .status(500)
    .json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
}
