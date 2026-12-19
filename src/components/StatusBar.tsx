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
    <footer className="statusbar">
      <div className="statusbar__group">
        {left.map((i) => (
          <span key={i.id} className="statusbar__item">
            {i.label}
          </span>
        ))}
      </div>
      <div className="statusbar__group">
        {right.map((i) => (
          <span key={i.id} className="statusbar__item">
            {i.label}
          </span>
        ))}
      </div>
    </footer>
  );
}
