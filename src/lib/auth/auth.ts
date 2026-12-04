import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { genericOAuth } from "better-auth/plugins";

import * as schema from "@/src/db/schema";

import { env } from "@/src/lib/env";
import { db } from "../../db";
import { getBaseURLConfig } from "./baseURL";
import { getStravaUserInfo, mapStravaProfileToUser } from "./strava";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: getBaseURLConfig(env.BETTER_AUTH_URL),
  account: {
    accountLinking: {
      // Strava does not provide an email address - this option is a workaround https://www.better-auth.com/docs/concepts/users-accounts#manually-linking-accounts
      allowDifferentEmails: true,
    },
  },
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  plugins: [
    genericOAuth({
      config: [
        {
          providerId: "strava",
          authorizationUrl: "https://www.strava.com/oauth/authorize",
          tokenUrl: "https://www.strava.com/oauth/token",
          clientId: env.AUTH_STRAVA_ID,
          clientSecret: env.AUTH_STRAVA_SECRET,
          scopes: ["activity:read_all"],
          getUserInfo: (tokens) => getStravaUserInfo(tokens.accessToken),
          mapProfileToUser: mapStravaProfileToUser,
        },
      ],
    }),
  ],
});
