import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const HEX = /^#([0-9a-f]{6})$/i;

export interface ColorPickerProps {
  value: string;
  onValueChange: (hex: string) => void;
  label: string;
  /** Preset swatches. */
  swatches?: string[];
  className?: string;
}

/** A color well, a hex text field, and optional preset swatches. Values are #rrggbb. */
export function ColorPicker({ value, onValueChange, label, swatches = [], className }: ColorPickerProps) {
  const [draft, setDraft] = React.useState(value);
  React.useEffect(() => setDraft(value), [value]);
  const id = React.useId();

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} color`}
          value={HEX.test(value) ? value : "#000000"}
          onChange={(e) => onValueChange(e.target.value)}
          className="size-8 cursor-pointer rounded-md border bg-transparent p-0.5"
        />
        <Input
          id={id}
          value={draft}
          spellCheck={false}
          className="h-8 w-28 font-mono"
          onChange={(e) => {
            setDraft(e.target.value);
            if (HEX.test(e.target.value)) onValueChange(e.target.value);
          }}
          onBlur={() => setDraft(value)}
        />
      </div>
      {swatches.length > 0 && (
        <div role="group" aria-label="Preset colors" className="flex flex-wrap gap-1.5">
          {swatches.map((s) => (
            <button
              key={s}
              type="button"
              aria-label={s}
              aria-pressed={s.toLowerCase() === value.toLowerCase()}
              onClick={() => onValueChange(s)}
              style={{ backgroundColor: s }}
              className="size-6 rounded-md border aria-pressed:ring-2 aria-pressed:ring-ring"
            />
          ))}
        </div>
      )}
    </div>
  );
}
