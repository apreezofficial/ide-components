import * as React from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: { label: string; onClick: () => void };
  className?: string;
}

/** Shown in a panel that has nothing to display yet, with an optional next step. */
export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 p-6 text-center", className)}>
      <div className="text-muted-foreground">{icon ?? <Inbox className="size-8" aria-hidden />}</div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="max-w-xs text-xs text-muted-foreground">{description}</p>}
      {action && (
        <Button size="sm" variant="secondary" onClick={action.onClick} className="mt-1">
          {action.label}
        </Button>
      )}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  /** Recovery action, such as Retry. */
  onRetry?: () => void;
  retryLabel?: string;
  /** Optional technical detail, shown in a collapsed block. */
  details?: string;
  className?: string;
}

/** Shown when something failed, with a way to recover. */
export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  details,
  className,
}: ErrorStateProps) {
  return (
    <div role="alert" className={cn("flex flex-col items-center gap-2 p-6 text-center", className)}>
      <AlertTriangle className="size-8 text-destructive" aria-hidden />
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="max-w-sm text-xs text-muted-foreground">{message}</p>
      {onRetry && (
        <Button size="sm" variant="outline" onClick={onRetry} className="mt-1">
          {retryLabel}
        </Button>
      )}
      {details && (
        <details className="mt-2 max-w-sm text-left text-xs text-muted-foreground">
          <summary className="cursor-pointer">Details</summary>
          <pre className="mt-1 overflow-x-auto rounded-md bg-muted p-2 font-mono">{details}</pre>
        </details>
      )}
    </div>
  );
}
