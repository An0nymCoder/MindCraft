import { NextResponse } from "next/server";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/server/db";
import { getAuthenticatedUser, isAdminAuthorizedByHeader } from "@/lib/server/auth";
import type { UserRole, UserStatus } from "@/lib/auth";

async function requireAdmin(req: Request): Promise<boolean> {
  if (isAdminAuthorizedByHeader(req)) return true;
  const user = await getAuthenticatedUser();
  return user?.role === "admin";
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      role?: UserRole;
      status?: UserStatus;
      firstName?: string;
      lastName?: string;
    };

    await ensureSchema();
    const pool = getPool();

    if (body.role === "admin" || body.role === "user") {
      await pool.query("UPDATE users SET role = $1 WHERE id = $2", [body.role, id]);
    }
    if (body.status === "active" || body.status === "suspended") {
      await pool.query("UPDATE users SET status = $1 WHERE id = $2", [body.status, id]);
    }
    if (typeof body.firstName === "string" && body.firstName.trim()) {
      await pool.query("UPDATE users SET first_name = $1, last_name = $2 WHERE id = $3", [
        body.firstName.trim(),
        (body.lastName || "").trim(),
        id,
      ]);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/users/:id PATCH]", err);
    return NextResponse.json({ error: "Erreur mise à jour utilisateur." }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    await ensureSchema();
    await getPool().query("DELETE FROM users WHERE id = $1", [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/users/:id DELETE]", err);
    return NextResponse.json({ error: "Erreur suppression utilisateur." }, { status: 500 });
  }
}
