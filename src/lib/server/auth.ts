import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ensureSchema, getPool } from "./db";
import type { SessionUser, UserRole } from "@/lib/auth";

export const SESSION_COOKIE_NAME = "mc_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.JWT_SECRET ||
    "mindcraft-dev-secret-change-in-production-32chars";
  return new TextEncoder().encode(secret);
}

export function hashPasswordServer(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPasswordServer(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    sub: user.id,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecret());
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = await signSessionToken(user);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getAuthenticatedUser(): Promise<SessionUser | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = typeof payload.sub === "string" ? payload.sub : null;
    if (!userId) return null;

    await ensureSchema();
    const pool = getPool();
    const res = await pool.query<{
      id: string;
      first_name: string;
      last_name: string;
      email: string;
      role: UserRole;
      status: string;
    }>("SELECT id, first_name, last_name, email, role, status FROM users WHERE id = $1", [
      userId,
    ]);

    const row = res.rows[0];
    if (!row || row.status === "suspended") return null;

    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      role: row.role,
    };
  } catch {
    return null;
  }
}

export function isAdminAuthorizedByHeader(req: Request): boolean {
  const expected = process.env.ADMIN_PASSCODE || "MINDCRAFT-ADMIN";
  const provided = req.headers.get("x-admin-passcode");
  return Boolean(provided && provided === expected);
}
