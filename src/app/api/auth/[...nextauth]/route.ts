import { NextRequest, NextResponse } from "next/server";
import { handlers } from "@/lib/auth";

export const runtime = "nodejs";

async function handle(req: NextRequest, method: "GET" | "POST") {
  try {
    return await handlers[method](req);
  } catch (error) {
    console.error("[auth]", error);
    return NextResponse.json({ message: "Authentication service error." }, { status: 500 });
  }
}

export function GET(req: NextRequest, _ctx: { params: Promise<unknown> }) {
  return handle(req, "GET");
}

export function POST(req: NextRequest, _ctx: { params: Promise<unknown> }) {
  return handle(req, "POST");
}
