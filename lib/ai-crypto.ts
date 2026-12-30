import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from "node:crypto";

function getSettingsKey() {
  const value = process.env.SETTINGS_SECRET;
  if (!value || !/^[0-9a-fA-F]{64}$/.test(value)) {
    throw new Error("SETTINGS_SECRET must be 64 hex characters");
  }
  return Buffer.from(value, "hex");
}

export function encryptSecret(value: string): string {
  const key = getSettingsKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return [
    iv.toString("base64"),
    tag.toString("base64"),
    encrypted.toString("base64"),
  ].join(".");
}

export function decryptSecret(value: string): string {
  const key = getSettingsKey();
  const parts = value.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted secret");
  }

  const [ivPart, tagPart, encryptedPart] = parts;
  const iv = Buffer.from(ivPart, "base64");
  const tag = Buffer.from(tagPart, "base64");
  const encrypted = Buffer.from(encryptedPart, "base64");
  if (iv.length !== 12 || tag.length !== 16) {
    throw new Error("Invalid encrypted secret");
  }

  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString("utf8");
}
