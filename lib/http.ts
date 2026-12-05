import { NextResponse } from "next/server";

export function errorResponse(error: unknown) {
  console.error(error);
  return NextResponse.json({ error: "The request could not be completed." }, { status: 500 });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}
