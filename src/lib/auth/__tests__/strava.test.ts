// @vitest-environment node
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { reportError } from "@/src/lib/monitoring/report";

import { getStravaUserInfo, mapStravaProfileToUser } from "../strava";

vi.mock("@/src/lib/monitoring/report", () => ({ reportError: vi.fn() }));

const profile = {
  id: 12345,
  firstname: "Ada",
  lastname: "Lovelace",
  profile: "https://example.com/avatar.jpg",
  email: "12345@stravadummyemail.com",
  city: "London",
  weight: 60,
};

describe("mapStravaProfileToUser", () => {
  test("joins first and last name and uses the profile photo as the image", () => {
    expect(mapStravaProfileToUser(profile)).toEqual({
      name: "Ada Lovelace",
      image: "https://example.com/avatar.jpg",
    });
  });

  test("handles a missing name part", () => {
    expect(mapStravaProfileToUser({ ...profile, lastname: null }).name).toBe(
      "Ada",
    );
  });

  test("leaves image undefined when Strava has no profile photo", () => {
    expect(
      mapStravaProfileToUser({ ...profile, profile: undefined }).image,
    ).toBeUndefined();
  });

  test("does not return the Strava id or other raw profile fields", () => {
    const user = mapStravaProfileToUser(profile);

    expect(user).not.toHaveProperty("id");
    expect(user).not.toHaveProperty("city");
    expect(user).not.toHaveProperty("weight");
  });
});

describe("getStravaUserInfo", () => {
  beforeEach(() => {
    vi.mocked(reportError).mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubAthleteResponse(status: number, body: unknown) {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(body), { status })),
    );
  }

  test("returns the profile with a placeholder email", async () => {
    stubAthleteResponse(200, profile);

    await expect(getStravaUserInfo("token-abc")).resolves.toMatchObject({
      id: 12345,
      email: "12345@stravadummyemail.com",
    });
    expect(reportError).not.toHaveBeenCalled();
  });

  test("reports Strava's status and errors, and returns null, when the request fails", async () => {
    const errors = [{ resource: "Application", code: "inactive" }];
    stubAthleteResponse(403, { message: "Forbidden", errors });

    await expect(getStravaUserInfo("token-abc")).resolves.toBeNull();

    expect(reportError).toHaveBeenCalledOnce();
    expect(reportError).toHaveBeenCalledWith(expect.any(Error), {
      tags: { provider: "strava", status: 403 },
      extra: { errors: JSON.stringify(errors) },
    });
  });

  test("never reports the access token or profile data", async () => {
    stubAthleteResponse(200, { ...profile, id: "not-a-number" });

    await expect(getStravaUserInfo("token-abc")).resolves.toBeNull();

    const reported = JSON.stringify(vi.mocked(reportError).mock.calls);
    expect(reported).not.toContain("token-abc");
    expect(reported).not.toContain("Lovelace");
    expect(reported).not.toContain("London");
  });
});
