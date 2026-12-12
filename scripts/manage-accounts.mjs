import { PrismaClient } from "@prisma/client";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { hashPassword } from "../lib/password.mjs";

const prisma = new PrismaClient();
const [command, value] = process.argv.slice(2);
const email = value?.trim().toLowerCase();
const isEmail = email && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

async function passwordPrompt(label) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error("An interactive terminal is required to enter a password.");
  const muted = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
  const reader = createInterface({ input: process.stdin, output: muted, terminal: true });
  try {
    process.stdout.write(label);
    return await new Promise((resolve) => reader.question("", resolve));
  } finally {
    reader.close();
    process.stdout.write("\n");
  }
}

async function main() {
  if ((command === "create-local" || command === "reset-local") && isEmail) {
    const password = await passwordPrompt("Password (at least 12 characters): ");
    const confirmation = await passwordPrompt("Confirm password: ");
    if (password.length < 12 || password.length > 1024) throw new Error("Password must contain 12 to 1024 characters.");
    if (password !== confirmation) throw new Error("Passwords do not match.");
    const passwordHash = await hashPassword(password);
    if (command === "create-local") {
      await prisma.loginAccount.create({ data: { provider: "local", subject: email, passwordHash } });
    } else {
      await prisma.loginAccount.update({ where: { provider_subject: { provider: "local", subject: email } }, data: { passwordHash, sessionVersion: { increment: 1 }, failedAttempts: 0, lockedUntil: null } });
    }
    console.log("Local account saved.");
  } else if (command === "remove-local" && isEmail) {
    await prisma.loginAccount.delete({ where: { provider_subject: { provider: "local", subject: email } } });
    console.log("Account access removed.");
  } else {
    throw new Error("Usage: npm run accounts -- create-local|reset-local|remove-local EMAIL");
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Account management failed.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
