export interface StatusItem {
  id: string;
  label: string;
  align?: "left" | "right";
}

export interface StatusBarProps {
  items: StatusItem[];
}

/** A thin bar along the bottom of the window for status text. */
export function StatusBar({ items }: StatusBarProps) {
  const left = items.filter((i) => i.align !== "right");
  const right = items.filter((i) => i.align === "right");

  return (
    <footer className="flex h-6 shrink-0 items-center justify-between bg-primary px-2.5 text-xs text-primary-foreground">
      <div className="flex gap-4">
        {left.map((i) => (
          <span key={i.id} className="opacity-90">
            {i.label}
          </span>
        ))}
      </div>
      <div className="flex gap-4">
        {right.map((i) => (
          <span key={i.id} className="opacity-90">
            {i.label}
          </span>
        ))}
      </div>
    </footer>
  );
}
