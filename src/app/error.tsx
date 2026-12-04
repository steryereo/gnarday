"use client";

import Link from "next/link";
import { useEffect } from "react";

import { reportBoundaryError } from "@/src/lib/monitoring/report";

import ErrorScreen from "@/src/components/ErrorScreen";
import { Button } from "@/src/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    reportBoundaryError(error);
  }, [error]);

  return (
    <ErrorScreen
      title="Something went wrong"
      message="We couldn't load your season. Try again in a moment."
    >
      <Button type="button" onClick={() => retry()}>
        Try again
      </Button>
      <Button asChild variant="outline">
        <Link href="/login">Sign in again</Link>
      </Button>
    </ErrorScreen>
  );
}
