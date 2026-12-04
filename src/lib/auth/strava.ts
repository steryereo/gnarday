import { reportError } from "@/src/lib/monitoring/report";

type StravaAthleteProfile = {
  firstname?: unknown;
  lastname?: unknown;
  profile?: unknown;
  [key: string]: unknown;
};

export function mapStravaProfileToUser(profile: StravaAthleteProfile) {
  const name = [profile.firstname, profile.lastname]
    .filter((part): part is string => typeof part === "string" && part !== "")
    .join(" ");

  return {
    name,
    image: typeof profile.profile === "string" ? profile.profile : undefined,
  };
}

export async function getStravaUserInfo(accessToken: string | undefined) {
  const response = await fetch("https://www.strava.com/api/v3/athlete", {
    method: "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const profile = await response.json().catch(() => null);

  if (!response.ok || typeof profile?.id !== "number") {
    reportError(new Error("Strava /athlete request failed during sign-in"), {
      tags: { provider: "strava", status: response.status },
      extra: { errors: JSON.stringify(profile?.errors ?? null) },
    });
    return null;
  }

  return {
    ...profile,
    email: `${profile.id}@stravadummyemail.com`,
  };
}
