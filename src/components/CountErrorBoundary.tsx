"use client";

import { catchError, type ErrorInfo } from "next/error";
import { useEffect, useTransition } from "react";

import { reportBoundaryError } from "@/src/lib/monitoring/report";

const MIN_RETRY_MS = 500;

function CountErrorFallback(_props: object, { error, retry }: ErrorInfo) {
  const [isRetrying, startTransition] = useTransition();

  useEffect(() => {
    reportBoundaryError(error);
  }, [error]);

  function handleRetry() {
    startTransition(async () => {
      retry();
      await new Promise((resolve) => setTimeout(resolve, MIN_RETRY_MS));
    });
  }

  return (
    <div
      role="alert"
      className="flex size-[150px] flex-col items-center justify-center gap-3 rounded-full bg-white/85 text-center"
    >
      <p className="max-w-28 text-sm font-semibold leading-tight">
        Couldn&apos;t reach Strava
      </p>
      <button
        type="button"
        onClick={handleRetry}
        disabled={isRetrying}
        aria-busy={isRetrying}
        className="min-w-24 cursor-pointer rounded-full bg-onyx px-4 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-onyx disabled:cursor-default disabled:opacity-60"
      >
        {isRetrying ? "Trying…" : "Try again"}
      </button>
    </div>
  );
}

export default catchError(CountErrorFallback);
