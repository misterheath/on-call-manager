import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/password.mjs";

if (process.env.AUTH_TEST_ALLOW_DB_WRITES !== "1" || !process.env.DATABASE_URL || !process.env.NEXTAUTH_URL || !process.env.NEXTAUTH_SECRET) {
  throw new Error("Set DATABASE_URL, NEXTAUTH_URL, NEXTAUTH_SECRET, and AUTH_TEST_ALLOW_DB_WRITES=1 for a disposable database.");
}

const { encode } = createRequire(import.meta.url)("next-auth/jwt");
const prisma = new PrismaClient();
const email = `auth-test-${randomUUID()}@example.com`;
const password = "test password for login";
const origin = new URL(process.env.NEXTAUTH_URL).origin;
let account;
let microsoftAccount;

function client() {
  const cookies = new Map();
  return async (path, options = {}) => {
    const headers = new Headers(options.headers);
    if (cookies.size) headers.set("Cookie", [...cookies].map(([key, value]) => `${key}=${value}`).join("; "));
    const response = await fetch(new URL(path, origin), { ...options, headers, redirect: "manual" });
    for (const cookie of response.headers.getSetCookie()) {
      const [pair] = cookie.split(";");
      const separator = pair.indexOf("=");
      cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
    }
    return response;
  };
}

async function signIn(request, address = email, secret = password) {
  const csrf = await (await request("/api/auth/csrf")).json();
  const response = await request("/api/auth/callback/credentials", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrfToken: csrf.csrfToken, email: address, password: secret, callbackUrl: "/", json: "true" }),
  });
  return response;
}

before(async () => {
  account = await prisma.loginAccount.create({ data: { provider: "local", subject: email, passwordHash: await hashPassword(password) } });
  microsoftAccount = await prisma.loginAccount.create({ data: { provider: "microsoft", subject: randomUUID() } });
});

after(async () => {
  if (account) await prisma.loginAccount.deleteMany({ where: { id: account.id } });
  if (microsoftAccount) await prisma.loginAccount.deleteMany({ where: { id: microsoftAccount.id } });
  await prisma.$disconnect();
});

test("only email and password sign-in is available and old Microsoft sessions are rejected", async () => {
  const request = client();
  const providers = await (await request("/api/auth/providers")).json();
  assert.deepEqual(Object.keys(providers), ["credentials"]);
  const token = await encode({ secret: process.env.NEXTAUTH_SECRET, token: { accountId: microsoftAccount.id, sessionVersion: microsoftAccount.sessionVersion } });
  const cookie = `${origin.startsWith("https:") ? "__Secure-" : ""}next-auth.session-token=${token}`;
  assert.equal((await fetch(new URL("/api/shifts", origin), { headers: { Cookie: cookie } })).status, 401);
});

test("unauthenticated requests cannot access schedules or writes", async () => {
  const request = client();
  const home = await request("/");
  assert.equal(home.status, 307);
  assert.match(home.headers.get("location"), /\/sign-in/);
  for (const [path, method] of [["/api/shifts", "GET"], ["/api/export", "GET"], ["/api/shifts", "POST"], ["/api/import", "POST"]]) {
    assert.equal((await request(path, { method, headers: { Origin: origin } })).status, 401);
  }
});

test("local login, CSRF origin protection, and revocation", async () => {
  const request = client();
  assert.equal((await signIn(request, email, "wrong password")).status, 401);
  assert.equal((await request("/api/shifts")).status, 401);
  assert.equal((await signIn(request)).status, 200);
  assert.equal((await request("/api/shifts")).status, 200);
  assert.equal((await request("/api/export")).status, 200);
  assert.equal((await request("/api/shifts", { method: "POST", headers: { Origin: "https://untrusted.example" } })).status, 403);
  assert.equal((await request("/api/import", { method: "POST", headers: { Origin: "https://untrusted.example" } })).status, 403);
  assert.equal((await request("/api/import", { method: "POST", headers: { Origin: origin }, body: new FormData() })).status, 400);
  const csrf = await (await request("/api/auth/csrf")).json();
  await request("/api/auth/signout", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrfToken: csrf.csrfToken, callbackUrl: "/", json: "true" }),
  });
  assert.equal((await request("/api/shifts")).status, 401);
  assert.equal((await signIn(request)).status, 200);
  await prisma.loginAccount.update({ where: { id: account.id }, data: { sessionVersion: { increment: 1 } } });
  assert.equal((await request("/api/shifts")).status, 401);
});

test("failed local attempts temporarily lock the account", async () => {
  const request = client();
  for (let i = 0; i < 5; i++) assert.equal((await signIn(request, email, "wrong password")).status, 401);
  assert.equal((await signIn(request)).status, 401);
  assert.equal((await request("/api/shifts")).status, 401);
  const locked = await prisma.loginAccount.findUniqueOrThrow({ where: { id: account.id } });
  assert.ok(locked.lockedUntil > new Date());
});
