import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import ErrorPage from "../error";
import NotFound from "../not-found";

describe("ErrorPage", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  test("shows a generic message without the error details", () => {
    render(
      <ErrorPage
        error={new Error("connection to db.internal refused")}
        retry={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Something went wrong" }),
    ).toBeTruthy();
    expect(screen.queryByText(/db\.internal/)).toBeNull();
  });

  test("try again calls retry", () => {
    const retry = vi.fn();
    render(<ErrorPage error={new Error("boom")} retry={retry} />);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledOnce();
  });

  test("offers a way back to sign in", () => {
    render(<ErrorPage error={new Error("boom")} retry={vi.fn()} />);

    expect(
      screen.getByRole("link", { name: "Sign in again" }).getAttribute("href"),
    ).toBe("/login");
  });
});

describe("NotFound", () => {
  afterEach(cleanup);

  test("links home", () => {
    render(<NotFound />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Go home" }).getAttribute("href"),
    ).toBe("/");
  });
});
