// @vitest-environment node
import * as Sentry from "@sentry/nextjs";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { reportBoundaryError, reportError, reportWarning } from "../report";

vi.mock("@sentry/nextjs", () => ({
  isEnabled: vi.fn(),
  captureException: vi.fn(),
  captureMessage: vi.fn(),
}));

const isEnabled = vi.mocked(Sentry.isEnabled);

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("reportError", () => {
  test("sends to Sentry when it is enabled", () => {
    isEnabled.mockReturnValue(true);
    const error = new Error("boom");

    reportError(error, { tags: { provider: "strava" } });

    expect(Sentry.captureException).toHaveBeenCalledWith(error, {
      tags: { provider: "strava" },
    });
    expect(console.error).not.toHaveBeenCalled();
  });

  test("logs to the console when Sentry is off", () => {
    isEnabled.mockReturnValue(false);
    const error = new Error("boom");

    reportError(error);

    expect(Sentry.captureException).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(error, {});
  });
});

describe("reportWarning", () => {
  test("sends a warning-level message to Sentry when it is enabled", () => {
    isEnabled.mockReturnValue(true);

    reportWarning("hit the limit", { extra: { maxPages: 10 } });

    expect(Sentry.captureMessage).toHaveBeenCalledWith("hit the limit", {
      level: "warning",
      extra: { maxPages: 10 },
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  test("logs to the console when Sentry is off", () => {
    isEnabled.mockReturnValue(false);

    reportWarning("hit the limit");

    expect(Sentry.captureMessage).not.toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalledWith("hit the limit", {});
  });
});

describe("reportBoundaryError", () => {
  test("reports errors thrown in the browser", () => {
    const error = new Error("render failed");

    reportBoundaryError(error);

    expect(Sentry.captureException).toHaveBeenCalledWith(error);
  });

  test("skips server errors, which were already reported on the server", () => {
    const error = Object.assign(new Error("An error occurred"), {
      digest: "3414055774",
    });

    reportBoundaryError(error);

    expect(Sentry.captureException).not.toHaveBeenCalled();
  });
});
