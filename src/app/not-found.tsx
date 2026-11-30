import type { Metadata } from "next";
import Link from "next/link";

import ErrorScreen from "@/src/components/ErrorScreen";
import { Button } from "@/src/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <ErrorScreen
      title="Page not found"
      message="There's nothing here. Head back to count your days."
    >
      <Button asChild>
        <Link href="/">Go home</Link>
      </Button>
    </ErrorScreen>
  );
}
