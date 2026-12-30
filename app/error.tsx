"use client";

import NextLink from "next/link";
import { buttonVariants } from "@heroui/styles";
import { ErrorState } from "@/components/states/ErrorState";

interface RootErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RootError({ reset }: RootErrorProps) {
  return (
    <div className="mx-auto max-w-xl py-8">
      <ErrorState
        title="Unable to load this page"
        description="An unexpected problem interrupted loading. Try again or return to the overview page."
        onRetry={reset}
        action={
          <NextLink
            href="/"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Back to overview
          </NextLink>
        }
      />
    </div>
  );
}
