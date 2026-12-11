import { NextResponse } from "next/server";
import { authorizedAccount, trustedOrigin } from "@/lib/auth";

export async function requireAccess(request?: Request) {
  if (!await authorizedAccount()) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (request && !trustedOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  return null;
}

export function errorResponse(error: unknown) {
  console.error(error);
  return NextResponse.json({ error: "The request could not be completed." }, { status: 500 });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}
