// @vitest-environment node
import { resolveDynamicBaseURL } from "better-auth";
import { describe, expect, test } from "vitest";

import { getBaseURLConfig } from "../baseURL";

function resolveFor(host: string) {
  const config = getBaseURLConfig(undefined);

  if (typeof config === "string") {
    throw new Error("Expected a dynamic base URL config");
  }

  return resolveDynamicBaseURL(
    config,
    new Request(`https://${host}/api/auth/session`),
    "/api/auth",
  );
}

describe("getBaseURLConfig", () => {
  test("uses the configured URL when there is one", () => {
    expect(getBaseURLConfig("https://gnar.zone")).toBe("https://gnar.zone");
  });

  test.each([
    ["gnar.zone", "https://gnar.zone/api/auth"],
    [
      "deploy-preview-124--gnarzone.netlify.app",
      "https://deploy-preview-124--gnarzone.netlify.app/api/auth",
    ],
    [
      "main--gnarzone.netlify.app",
      "https://main--gnarzone.netlify.app/api/auth",
    ],
    ["localhost:3000", "https://localhost:3000/api/auth"],
  ])("derives the URL from an allowed host: %s", (host, expected) => {
    expect(resolveFor(host)).toBe(expected);
  });

  test.each([
    "evil.example",
    "gnar.zone.evil.example",
    "evil.netlify.app",
    "gnarzone-evil.netlify.app",
    "gnarzone.netlify.app.evil.example",
  ])("rejects a host that is not allowed: %s", (host) => {
    expect(() => resolveFor(host)).toThrow();
  });
});
