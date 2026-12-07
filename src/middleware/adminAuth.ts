import { randomUUID } from "node:crypto";
import { Request, Response, NextFunction } from "express";

import jwt, { JwtPayload } from "jsonwebtoken";
import { Admin } from "../models/Admin";
import { AdminSession } from "../models/AdminSession";

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
export const ACCESS_TOKEN_COOKIE = "admin_token";
export const REFRESH_TOKEN_COOKIE = "admin_refresh_token";
export const REFRESH_TOKEN_COOKIE_PATH = "/api/v1/admin/refresh";

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes.");
  }
  return secret;
}

export function signAccessToken(adminId: string, sessionId: string): string {
  return jwt.sign({ token_type: "access", sid: sessionId }, getJwtSecret(), {
    algorithm: "HS256",
    subject: adminId,
    jwtid: randomUUID(),
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
  });
}

export function signRefreshToken(adminId: string, sessionId: string): string {
  return jwt.sign({ token_type: "refresh", sid: sessionId }, getJwtSecret(), {
    algorithm: "HS256",
    subject: adminId,
    jwtid: randomUUID(),
    expiresIn: REFRESH_TOKEN_TTL_SECONDS,
  });
}

export function verifyAdminToken(
  token: string,
  tokenType: "access" | "refresh",
  secret: string,
): JwtPayload {
  const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
  if (
    typeof decoded === "string" ||
    decoded.token_type !== tokenType ||
    typeof decoded.sub !== "string" ||
    typeof decoded.sid !== "string" ||
    typeof decoded.jti !== "string"
  ) {
    throw new Error("Invalid admin token.");
  }
  return decoded;
}

export function setAdminSessionCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
) {
  res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_TOKEN_TTL_SECONDS * 1000,
  });
  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: REFRESH_TOKEN_COOKIE_PATH,
    maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
  });
}

export function clearAdminSessionCookies(res: Response) {
  res.clearCookie(ACCESS_TOKEN_COOKIE, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
  });
  res.clearCookie(REFRESH_TOKEN_COOKIE, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: REFRESH_TOKEN_COOKIE_PATH,
  });
}

function getToken(req: Request): string | undefined {
  const authorization = req.header("authorization");
  const bearer = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (bearer) return bearer;
  const cookie = req.cookies?.[ACCESS_TOKEN_COOKIE];
  return typeof cookie === "string" && cookie ? cookie : undefined;
}

async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
  required: boolean,
) {
  const token = getToken(req);
  if (!token) {
    if (required) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    return next();
  }

  let secret: string;
  try {
    secret = getJwtSecret();
  } catch (error) {
    return next(error);
  }

  let decoded: JwtPayload;
  try {
    decoded = verifyAdminToken(token, "access", secret);
  } catch {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  try {
    const [admin, session] = await Promise.all([
      Admin.findByPk(decoded.sub),
      AdminSession.findByPk(decoded.sid),
    ]);
    if (
      !admin ||
      !session ||
      session.adminId !== admin.id ||
      !session.refreshTokenHash ||
      session.expiresAt.getTime() <= Date.now()
    ) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    res.locals.admin = admin;
    res.locals.adminSession = session;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  return authenticate(req, res, next, true);
}

export function authenticateAdminIfPresent(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  return authenticate(req, res, next, false);
}
