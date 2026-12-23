import { NextResponse } from "next/server";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/server/db";
import { setSessionCookie, verifyPasswordServer } from "@/lib/server/auth";
import type { SessionUser, UserRole } from "@/lib/auth";

export async function POST(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Base de données non configurée sur le serveur (DATABASE_URL manquante)." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    await ensureSchema();
    const pool = getPool();
    const res = await pool.query<{
      id: string;
      first_name: string;
      last_name: string;
      email: string;
      password_hash: string;
      role: UserRole;
      status: string;
    }>(
      `SELECT id, first_name, last_name, email, password_hash, role, status
       FROM users WHERE email = $1`,
      [email]
    );

    const row = res.rows[0];
    if (!row) {
      return NextResponse.json(
        { error: "Aucun compte trouvé pour cette adresse e-mail." },
        { status: 401 }
      );
    }
    if (row.status === "suspended") {
      return NextResponse.json(
        { error: "Ce compte a été suspendu par un administrateur." },
        { status: 403 }
      );
    }
    if (!verifyPasswordServer(password, row.password_hash)) {
      return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
    }

    const user: SessionUser = {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      role: row.role,
    };
    await setSessionCookie(user);

    return NextResponse.json({ user });
  } catch (err) {
    console.error("[api/auth/login]", err);
    return NextResponse.json(
      { error: "Erreur serveur lors de la connexion." },
      { status: 500 }
    );
  }
}
