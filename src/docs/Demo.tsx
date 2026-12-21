import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A labeled frame around one component in a docs example, like a story canvas. */
export function Demo({
  title,
  hint,
  wide,
  className,
  children,
}: {
  /** Usually the component's name. */
  title: string;
  /** A few words on what to try. */
  hint?: string;
  /** Span both columns of a DemoGrid. */
  wide?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure className={cn("m-0 min-w-0 overflow-hidden rounded-xl border bg-background/60", wide && "lg:col-span-2", className)}>
      <figcaption className="flex items-baseline justify-between gap-3 border-b bg-card/60 px-3.5 py-2">
        <span className="font-mono text-[12px] font-medium text-foreground">{title}</span>
        {hint && <span className="truncate text-[11px] text-muted-foreground">{hint}</span>}
      </figcaption>
      <div className="min-w-0 p-3.5">{children}</div>
    </figure>
  );
}

/** One column on narrow screens, two on wide ones. Columns can shrink below their content. */
export function DemoGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-2", className)}>{children}</div>;
}
