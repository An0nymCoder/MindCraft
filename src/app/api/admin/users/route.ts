import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/server/db";
import {
  getAuthenticatedUser,
  hashPasswordServer,
  isAdminAuthorizedByHeader,
} from "@/lib/server/auth";
import { createEmptyState } from "@/data/seedData";
import type { UserRole, UserStatus, UserWithStats } from "@/lib/auth";
import type { MindCraftState } from "@/types/mindcraft";

export const dynamic = "force-dynamic";

async function requireAdmin(req: Request): Promise<boolean> {
  if (isAdminAuthorizedByHeader(req)) return true;
  const user = await getAuthenticatedUser();
  return user?.role === "admin";
}

export async function GET(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }

  try {
    await ensureSchema();
    const pool = getPool();
    const res = await pool.query<{
      id: string;
      first_name: string;
      last_name: string;
      email: string;
      role: UserRole;
      status: UserStatus;
      created_at: string;
      data: Partial<MindCraftState> | null;
    }>(`
      SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.status, u.created_at, w.data
      FROM users u
      LEFT JOIN user_workspaces w ON w.user_id = u.id
      ORDER BY u.created_at DESC
    `);

    const users: UserWithStats[] = res.rows.map((row) => {
      const data = row.data || {};
      const tasks = data.tasks ?? [];
      return {
        id: row.id,
        firstName: row.first_name,
        lastName: row.last_name,
        email: row.email,
        role: row.role,
        status: row.status,
        createdAt: new Date(row.created_at).toISOString(),
        stats: {
          tasksTotal: tasks.length,
          tasksCompleted: tasks.filter((t) => t.status === "Completed").length,
          projectsTotal: (data.projects ?? []).length,
          goalsTotal: (data.goals ?? []).length,
          habitsTotal: (data.habits ?? []).length,
          coursesTotal: (data.courses ?? []).length,
          journalTotal: (data.journal ?? []).length,
          eventsTotal: (data.events ?? []).length,
        },
      };
    });

    return NextResponse.json({ users });
  } catch (err) {
    console.error("[api/admin/users GET]", err);
    return NextResponse.json({ error: "Erreur lecture utilisateurs." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      firstName?: string;
      lastName?: string;
      email?: string;
      password?: string;
      role?: UserRole;
    };

    const firstName = (body.firstName || "").trim();
    const lastName = (body.lastName || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const role: UserRole = body.role === "admin" ? "admin" : "user";

    if (!firstName || !email.includes("@") || password.length < 8) {
      return NextResponse.json(
        { error: "Nom, e-mail valide et mot de passe (8 car. min) requis." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();
    const exists = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (exists.rows.length > 0) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec cette adresse e-mail." },
        { status: 409 }
      );
    }

    const id = `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
    const passwordHash = hashPasswordServer(password);

    await pool.query(
      `INSERT INTO users (id, first_name, last_name, email, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'active')`,
      [id, firstName, lastName, email, passwordHash, role]
    );

    const initialWorkspace = createEmptyState(firstName, lastName, email);
    await pool.query(
      `INSERT INTO user_workspaces (user_id, data) VALUES ($1, $2::jsonb)`,
      [id, JSON.stringify(initialWorkspace)]
    );

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("[api/admin/users POST]", err);
    return NextResponse.json({ error: "Erreur création utilisateur." }, { status: 500 });
  }
}
