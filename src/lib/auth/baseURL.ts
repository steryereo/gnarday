import type { BetterAuthOptions } from "better-auth";

export const ALLOWED_HOSTS = [
  "gnar.zone",
  "*--gnarzone.netlify.app",
  "localhost:*",
];

export function getBaseURLConfig(
  url: string | undefined,
): NonNullable<BetterAuthOptions["baseURL"]> {
  return url ?? { allowedHosts: ALLOWED_HOSTS };
}
