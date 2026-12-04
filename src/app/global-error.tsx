"use client";

import { useEffect } from "react";

import { reportBoundaryError } from "@/src/lib/monitoring/report";

import ErrorScreen from "@/src/components/ErrorScreen";
import { Button } from "@/src/components/ui/button";
import { libreFranklin } from "@/src/lib/fonts";

import "./globals.css";

export default function GlobalError({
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
    <html lang="en">
      <title>Something went wrong | GnarZone</title>
      <body className={`${libreFranklin.className} text-onyx`}>
        <div className="min-h-dvh flex flex-col text-pretty p-12">
          <ErrorScreen
            title="Something went wrong"
            message="GnarZone hit an unexpected error. Try again in a moment."
          >
            <Button type="button" onClick={() => retry()}>
              Try again
            </Button>
          </ErrorScreen>
        </div>
      </body>
    </html>
  );
}
