import { withSentryConfig } from "@sentry/nextjs/config";

const uploadToSentry = Boolean(process.env.SENTRY_AUTH_TOKEN);

/** @type {import("next").NextConfig} */
const nextConfig = {
  // No remote-image allowlist: the only remote image is the user avatar,
  // which renders with `unoptimized` so Next never fetches it server-side.
  env: {
    NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env.CONTEXT ?? "development",
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  telemetry: false,
  sourcemaps: { disable: !uploadToSentry },
  release: { create: uploadToSentry },
});
