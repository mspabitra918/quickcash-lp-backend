import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { JwtPayload } from "jsonwebtoken";
import { UniqueConstraintError } from "sequelize";
import { sequelize } from "../config/database";
import { Admin } from "../models/Admin";
import { AdminSession } from "../models/AdminSession";
import { adminCredentialsSchema } from "../validators/admin.schema";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_TTL_SECONDS,
  clearAdminSessionCookies,
  getJwtSecret,
  setAdminSessionCookies,
  signAccessToken,
  signRefreshToken,
  verifyAdminToken,
} from "../middleware/adminAuth";

const PASSWORD_ROUNDS = 12;

function publicAdmin(admin: Admin) {
  return { id: admin.id, email: admin.email };
}

function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function refreshTokenMatches(storedHash: string, token: string): boolean {
  if (!/^[a-f0-9]{64}$/i.test(storedHash)) return false;
  return timingSafeEqual(
    Buffer.from(storedHash, "hex"),
    Buffer.from(hashRefreshToken(token), "hex"),
  );
}

export async function registerAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const parsed = adminCredentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid admin credentials.",
      errors: parsed.error.flatten(),
    });
  }

  const email = parsed.data.email.toLowerCase();
  try {
    if ((await Admin.count()) > 0 && !res.locals.admin) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, PASSWORD_ROUNDS);
    const result = await sequelize.transaction(async (transaction) => {
      await sequelize.query("SELECT pg_advisory_xact_lock(721914001)", {
        transaction,
      });

      const adminCount = await Admin.count({ transaction });
      if (adminCount > 0 && !res.locals.admin) {
        return { error: "unauthorized" as const };
      }

      const existing = await Admin.findOne({
        where: { email },
        transaction,
      });
      if (existing) return { error: "duplicate" as const };

      const admin = await Admin.create(
        { email, passwordHash },
        { transaction },
      );
      return { admin };
    });

    if ("error" in result) {
      const status = result.error === "duplicate" ? 409 : 401;
      const message =
        result.error === "duplicate"
          ? "Email is already registered."
          : "Unauthorized";
      return res.status(status).json({ success: false, message });
    }

    return res.status(201).json({
      success: true,
      admin: publicAdmin(result.admin),
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res
        .status(409)
        .json({ success: false, message: "Email is already registered." });
    }
    return next(error);
  }
}

export async function loginAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const parsed = adminCredentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  try {
    const email = parsed.data.email.toLowerCase();
    const admin = await Admin.findOne({ where: { email } });
    const passwordMatches =
      admin && (await bcrypt.compare(parsed.data.password, admin.passwordHash));
    if (!admin || !passwordMatches) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    const sessionId = randomUUID();
    const refreshExpiresAt = new Date(
      Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000,
    );
    const accessToken = signAccessToken(admin.id, sessionId);
    const refreshToken = signRefreshToken(admin.id, sessionId);
    await AdminSession.create({
      id: sessionId,
      adminId: admin.id,
      refreshTokenHash: hashRefreshToken(refreshToken),
      expiresAt: refreshExpiresAt,
    });
    setAdminSessionCookies(res, accessToken, refreshToken);

    return res.json({
      success: true,
      admin: publicAdmin(admin),
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: "Bearer",
      expires_in: ACCESS_TOKEN_TTL_SECONDS,
      refresh_expires_at: refreshExpiresAt.toISOString(),
    });
  } catch (error) {
    return next(error);
  }
}

export async function refreshAdminSession(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const refreshToken =
    req.cookies?.[REFRESH_TOKEN_COOKIE] ?? req.body?.refresh_token;
  if (typeof refreshToken !== "string" || !refreshToken) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  let secret: string;
  try {
    secret = getJwtSecret();
  } catch (error) {
    return next(error);
  }

  let claims: JwtPayload;
  try {
    claims = verifyAdminToken(refreshToken, "refresh", secret);
  } catch {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  try {
    const rotation = await sequelize.transaction(async (transaction) => {
      const session = await AdminSession.findByPk(claims.sid, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (
        !session ||
        session.adminId !== claims.sub ||
        session.expiresAt.getTime() <= Date.now() ||
        !refreshTokenMatches(session.refreshTokenHash, refreshToken)
      ) {
        return null;
      }

      const admin = await Admin.findByPk(claims.sub, { transaction });
      if (!admin) return null;

      const refreshExpiresAt = new Date(
        Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000,
      );
      const accessToken = signAccessToken(admin.id, session.id);
      const nextRefreshToken = signRefreshToken(admin.id, session.id);
      await session.update(
        {
          refreshTokenHash: hashRefreshToken(nextRefreshToken),
          expiresAt: refreshExpiresAt,
        },
        { transaction },
      );

      return {
        admin,
        accessToken,
        refreshToken: nextRefreshToken,
        refreshExpiresAt,
      };
    });

    if (!rotation) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    setAdminSessionCookies(res, rotation.accessToken, rotation.refreshToken);
    return res.json({
      success: true,
      admin: publicAdmin(rotation.admin),
      access_token: rotation.accessToken,
      refresh_token: rotation.refreshToken,
      token_type: "Bearer",
      expires_in: ACCESS_TOKEN_TTL_SECONDS,
      refresh_expires_at: rotation.refreshExpiresAt.toISOString(),
    });
  } catch (error) {
    return next(error);
  }
}

export async function logoutAdmin(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const session = res.locals.adminSession;
    await session.destroy();
    clearAdminSessionCookies(res);
    return res.json({ success: true, message: "Logged out." });
  } catch (error) {
    return next(error);
  }
}

export function getAdminProfile(
  _req: Request,
  res: Response,
) {
  const admin = res.locals.admin;
  return res.json({ success: true, admin: publicAdmin(admin) });
}
