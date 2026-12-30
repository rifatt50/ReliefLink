"use client";

import type { ReactNode } from "react";
import { Alert, Button } from "@heroui/react";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  action?: ReactNode;
}

export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this section right now. Please try again.",
  onRetry,
  retryLabel = "Try again",
  action,
}: ErrorStateProps) {
  return (
    <Alert status="danger" className="rounded-xl">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{title}</Alert.Title>
        <Alert.Description>{description}</Alert.Description>
        {(onRetry || action) ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {onRetry ? (
              <Button size="sm" variant="danger" onPress={onRetry}>
                {retryLabel}
              </Button>
            ) : null}
            {action}
          </div>
        ) : null}
      </Alert.Content>
    </Alert>
  );
}
