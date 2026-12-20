export interface StatusItem {
  id: string;
  label: string;
  align?: "left" | "right";
}

export interface StatusBarProps {
  items: StatusItem[];
}

/**
 * A thin bar along the bottom of the window for status text. Text is cut off
 * with an ellipsis instead of wrapping, and on narrow bars only the first two
 * items on the right stay visible.
 */
export function StatusBar({ items }: StatusBarProps) {
  const left = items.filter((i) => i.align !== "right");
  const right = items.filter((i) => i.align === "right");

  return (
    <footer className="@container flex h-7 shrink-0 items-center justify-between gap-3 bg-primary px-3 text-[11.5px] font-medium text-primary-foreground">
      <div className="flex min-w-0 items-center gap-4">
        {left.map((i) => (
          <span key={i.id} className="truncate opacity-95">
            {i.label}
          </span>
        ))}
      </div>
      <div className="flex shrink-0 items-center gap-4">
        {right.map((i, index) => (
          <span key={i.id} className={index < 2 ? "whitespace-nowrap opacity-95" : "hidden whitespace-nowrap opacity-95 @lg:inline"}>
            {i.label}
          </span>
        ))}
      </div>
    </footer>
  );
}
