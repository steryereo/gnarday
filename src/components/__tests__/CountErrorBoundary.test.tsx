import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import CountErrorBoundary from "../CountErrorBoundary";

let shouldThrow = true;

function Flaky() {
  if (shouldThrow) {
    throw new Error("Strava 429: secret upstream detail");
  }
  return <p>42</p>;
}

function renderWithRouter(refresh: () => void) {
  const router = { refresh } as unknown as AppRouterInstance;

  return render(
    <AppRouterContext.Provider value={router}>
      <CountErrorBoundary>
        <Flaky />
      </CountErrorBoundary>
    </AppRouterContext.Provider>,
  );
}

describe("CountErrorBoundary", () => {
  beforeEach(() => {
    shouldThrow = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  test("shows an inline alert without the error details", () => {
    renderWithRouter(vi.fn());

    expect(screen.getByRole("alert").textContent).toContain(
      "Couldn't reach Strava",
    );
    expect(screen.queryByText(/secret upstream detail/)).toBeNull();
  });

  test("try again refreshes the route and re-renders the children", async () => {
    const refresh = vi.fn();
    renderWithRouter(refresh);

    shouldThrow = false;
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(refresh).toHaveBeenCalledOnce();
    expect(await screen.findByText("42", {}, { timeout: 2000 })).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("stays busy for at least half a second while retrying", async () => {
    renderWithRouter(vi.fn());

    const startedAt = performance.now();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    const busy = await screen.findByRole("button", { name: "Trying…" });
    expect(busy).toHaveProperty("disabled", true);

    await screen.findByRole("button", { name: "Try again" }, { timeout: 2000 });
    expect(performance.now() - startedAt).toBeGreaterThanOrEqual(450);
  });
});
