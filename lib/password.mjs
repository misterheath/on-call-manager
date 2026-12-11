import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(password, hash) {
  const [algorithm, salt, stored] = hash.split("$");
  if (algorithm !== "scrypt" || !/^[0-9a-f]{32}$/.test(salt ?? "") || !/^[0-9a-f]{128}$/.test(stored ?? "")) {
    throw new Error("Invalid password hash.");
  }
  const key = await scrypt(password, salt, 64);
  return timingSafeEqual(key, Buffer.from(stored, "hex"));
}
