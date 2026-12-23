import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/server/db";
import { getAuthenticatedUser } from "@/lib/server/auth";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ user: null, mode: "local" });
  }
  const user = await getAuthenticatedUser();
  return NextResponse.json({ user, mode: "cloud" });
}
