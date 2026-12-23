import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/server/db";
import { hashPasswordServer, setSessionCookie } from "@/lib/server/auth";
import { createEmptyState } from "@/data/seedData";
import type { SessionUser, UserRole } from "@/lib/auth";

export async function POST(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Base de données non configurée sur le serveur (DATABASE_URL manquante)." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      firstName?: string;
      lastName?: string;
      email?: string;
      password?: string;
    };

    const firstName = (body.firstName || "").trim();
    const lastName = (body.lastName || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!firstName) {
      return NextResponse.json({ error: "Veuillez renseigner votre nom complet." }, { status: 400 });
    }
    if (!email.includes("@")) {
      return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Le mot de passe doit contenir au moins 8 caractères." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec cette adresse e-mail." },
        { status: 409 }
      );
    }

    const countRes = await pool.query<{ count: string }>("SELECT COUNT(*) AS count FROM users");
    const isFirstUser = Number(countRes.rows[0]?.count || 0) === 0;
    const role: UserRole = isFirstUser ? "admin" : "user";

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

    const user: SessionUser = { id, firstName, lastName, email, role };
    await setSessionCookie(user);

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("[api/auth/register]", err);
    return NextResponse.json(
      { error: "Erreur serveur lors de l'inscription." },
      { status: 500 }
    );
  }
}
