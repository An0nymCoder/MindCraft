import { NextResponse } from "next/server";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/server/db";
import { getAuthenticatedUser } from "@/lib/server/auth";
import { createEmptyState } from "@/data/seedData";
import type { MindCraftState } from "@/types/mindcraft";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  try {
    await ensureSchema();
    const pool = getPool();
    const res = await pool.query<{ data: MindCraftState }>(
      "SELECT data FROM user_workspaces WHERE user_id = $1",
      [user.id]
    );

    if (res.rows[0]?.data) {
      return NextResponse.json({ state: res.rows[0].data });
    }

    const fresh = createEmptyState(user.firstName, user.lastName, user.email);
    await pool.query(
      "INSERT INTO user_workspaces (user_id, data) VALUES ($1, $2::jsonb) ON CONFLICT (user_id) DO NOTHING",
      [user.id, JSON.stringify(fresh)]
    );
    return NextResponse.json({ state: fresh });
  } catch (err) {
    console.error("[api/state GET]", err);
    return NextResponse.json({ error: "Erreur lecture workspace." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { state?: MindCraftState };
    if (!body?.state || !body.state.profile || !Array.isArray(body.state.tasks)) {
      return NextResponse.json({ error: "Payload state invalide." }, { status: 400 });
    }

    await ensureSchema();
    const pool = getPool();
    await pool.query(
      `INSERT INTO user_workspaces (user_id, data, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
      [user.id, JSON.stringify(body.state)]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/state PUT]", err);
    return NextResponse.json({ error: "Erreur sauvegarde workspace." }, { status: 500 });
  }
}
