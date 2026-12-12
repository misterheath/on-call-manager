import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password.mjs";

const dummyHash = "scrypt$00000000000000000000000000000000$" + "00".repeat(64);

export function assertAuthConfig() {
  if (!process.env.NEXTAUTH_SECRET || process.env.NEXTAUTH_SECRET.length < 32) {
    throw new Error("NEXTAUTH_SECRET must contain at least 32 characters.");
  }
  try {
    const url = new URL(process.env.NEXTAUTH_URL ?? "");
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid protocol");
  } catch {
    throw new Error("NEXTAUTH_URL must be an absolute HTTP or HTTPS URL.");
  }
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/sign-in" },
  providers: [
    CredentialsProvider({
      name: "Local account",
      credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase() ?? "";
        const password = credentials?.password ?? "";
        if (email.length > 254 || password.length > 1024) return null;
        const account = await prisma.loginAccount.findUnique({ where: { provider_subject: { provider: "local", subject: email } } });
        const valid = await verifyPassword(password, account?.passwordHash ?? dummyHash);
        if (!account || !account.passwordHash || (account.lockedUntil && account.lockedUntil > new Date())) return null;
        if (!valid) {
          const updated = await prisma.loginAccount.update({ where: { id: account.id }, data: { failedAttempts: { increment: 1 } } });
          if (updated.failedAttempts >= 5) {
            await prisma.loginAccount.update({ where: { id: account.id }, data: { lockedUntil: new Date(Date.now() + 15 * 60_000) } });
          }
          return null;
        }
        await prisma.loginAccount.update({ where: { id: account.id }, data: { failedAttempts: 0, lockedUntil: null } });
        return { id: account.id, email: account.subject };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, user }) {
      if (account && user) {
        const approved = account.provider === "credentials"
          ? await prisma.loginAccount.findUnique({ where: { id: user.id } })
          : null;
        if (!approved || approved.provider !== "local") throw new Error("Account is no longer authorized.");
        token.accountId = approved.id;
        token.sessionVersion = approved.sessionVersion;
      }
      return token;
    },
    async session({ session, token }) {
      session.accountId = typeof token.accountId === "string" ? token.accountId : "";
      session.sessionVersion = typeof token.sessionVersion === "number" ? token.sessionVersion : -1;
      return session;
    },
  },
};

export async function authorizedAccount() {
  assertAuthConfig();
  const session = await getServerSession(authOptions);
  if (!session?.accountId) return null;
  const account = await prisma.loginAccount.findUnique({ where: { id: session.accountId } });
  return account && account.provider === "local" && account.sessionVersion === session.sessionVersion ? account : null;
}

export function trustedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !process.env.NEXTAUTH_URL) return false;
  try {
    return origin === new URL(process.env.NEXTAUTH_URL).origin;
  } catch {
    return false;
  }
}
