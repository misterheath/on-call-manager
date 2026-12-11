import NextAuth from "next-auth";
import type { NextRequest } from "next/server";
import { assertAuthConfig, authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);
function authHandler(request: NextRequest, context: { params: { nextauth: string[] } }) {
  assertAuthConfig();
  return handler(request, context);
}
export { authHandler as GET, authHandler as POST };
