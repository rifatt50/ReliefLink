import type { ReactNode } from "react";
import { Card } from "@heroui/react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card
      variant="secondary"
      className="border border-dashed border-border text-center"
    >
      <Card.Header className="items-center text-center">
        <Card.Title className="text-base font-semibold text-foreground">
          {title}
        </Card.Title>
        <Card.Description className="max-w-md text-sm text-muted">
          {description}
        </Card.Description>
      </Card.Header>
      {action ? (
        <Card.Footer className="justify-center pt-1">{action}</Card.Footer>
      ) : null}
    </Card>
  );
}
