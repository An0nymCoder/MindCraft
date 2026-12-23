import { NextResponse } from "next/server";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, database: "not_configured" });
  }
  try {
    await ensureSchema();
    await getPool().query("SELECT 1");
    return NextResponse.json({ ok: true, database: "connected" });
  } catch (err) {
    return NextResponse.json(
      { ok: false, database: "error", message: (err as Error).message },
      { status: 500 }
    );
  }
}
