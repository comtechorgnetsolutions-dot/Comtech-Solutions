import { hasEmailDeliveryConfiguration } from "./lib/email-config";

const productionSecrets = [
  "NEXTAUTH_SECRET",
  "RATE_LIMIT_SECRET",
  "DELIVERY_CRON_SECRET",
] as const;

export async function register() {
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const required = [
    "TURSO_DATABASE_URL",
    "TURSO_AUTH_TOKEN",
    "NEXTAUTH_URL",
    "COMTECH_CONTACT_EMAIL",
    "COMTECH_FROM_EMAIL",
    "RESEND_API_KEY",
    ...productionSecrets,
  ];
  const missing = required.filter((name) => !process.env[name]?.trim());
  if (missing.length) {
    throw new Error(`Missing required production configuration: ${missing.join(", ")}`);
  }
  if (!hasEmailDeliveryConfiguration()) {
    throw new Error("RESEND_API_KEY and COMTECH_FROM_EMAIL must be configured for email delivery.");
  }

  const publicUrl = new URL(process.env.NEXTAUTH_URL!);
  if (publicUrl.protocol !== "https:" || publicUrl.pathname !== "/" || publicUrl.search || publicUrl.hash) {
    throw new Error("NEXTAUTH_URL must be the canonical HTTPS origin in production.");
  }
  if (!/^libsql:\/\//.test(process.env.TURSO_DATABASE_URL!)) {
    throw new Error("TURSO_DATABASE_URL must point to a remote Turso libSQL database.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.COMTECH_CONTACT_EMAIL!)) {
    throw new Error("COMTECH_CONTACT_EMAIL must be a valid, monitored address.");
  }
  if (process.env.COMTECH_FROM_EMAIL!.includes(".invalid")) {
    throw new Error("COMTECH_FROM_EMAIL must be a sender verified by the configured email provider.");
  }

  for (const name of productionSecrets) {
    if (process.env[name]!.length < 32) {
      throw new Error(`${name} must contain at least 32 characters in production.`);
    }
  }
  if (new Set(productionSecrets.map((name) => process.env[name])).size !== productionSecrets.length) {
    throw new Error("NEXTAUTH_SECRET, RATE_LIMIT_SECRET, and DELIVERY_CRON_SECRET must be different.");
  }
}
