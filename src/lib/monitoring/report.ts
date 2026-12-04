import * as Sentry from "@sentry/nextjs";

type ReportContext = {
  tags?: Record<string, string | number>;
  extra?: Record<string, unknown>;
};

export function reportError(error: unknown, context: ReportContext = {}) {
  if (Sentry.isEnabled()) {
    Sentry.captureException(error, context);
    return;
  }

  console.error(error, context);
}

export function reportWarning(message: string, context: ReportContext = {}) {
  if (Sentry.isEnabled()) {
    Sentry.captureMessage(message, { level: "warning", ...context });
    return;
  }

  console.warn(message, context);
}

function isFromServer(error: unknown) {
  return (
    error instanceof Error &&
    typeof (error as Error & { digest?: unknown }).digest === "string"
  );
}

export function reportBoundaryError(error: unknown) {
  if (isFromServer(error)) {
    return;
  }

  Sentry.captureException(error);
}
