import * as React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchInputProps
  extends Omit<React.ComponentProps<"input">, "value" | "onChange" | "type"> {
  value: string;
  onValueChange: (value: string) => void;
  /** Accessible name, since the search box usually has no visible label. */
  label?: string;
  /** Optional filter control at the right edge, such as a button that opens filter options. */
  filter?: React.ReactNode;
}

/** Text search with a leading icon, a clear button, and an optional filter slot. */
export function SearchInput({ value, onValueChange, label = "Search", filter, className, ...props }: SearchInputProps) {
  const ref = React.useRef<HTMLInputElement>(null);
  return (
    <div className={cn("relative flex items-center gap-1", className)}>
      <Search aria-hidden className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" />
      <Input
        ref={ref}
        type="search"
        role="searchbox"
        aria-label={label}
        placeholder={props.placeholder ?? "Search"}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.preventDefault();
            onValueChange("");
          }
        }}
        className="h-8 pl-8 pr-8 [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onValueChange("");
            ref.current?.focus();
          }}
          className="absolute right-2 rounded p-0.5 text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
      {filter}
    </div>
  );
}
