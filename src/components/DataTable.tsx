import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export interface DataColumn<T> {
  id: string;
  header: string;
  /** Returns the cell's text. Used for sorting and as the default cell content. */
  accessor: (row: T) => string | number;
  /** Custom cell content. Defaults to the accessor's value. */
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: "left" | "right";
}

export interface DataTableProps<T> {
  columns: DataColumn<T>[];
  rows: T[];
  /** Stable key for each row. */
  rowKey: (row: T) => string;
  /** Show a checkbox column and let rows be selected. */
  selectable?: boolean;
  selectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  onRowClick?: (row: T) => void;
  label: string;
  emptyMessage?: string;
  className?: string;
}

type SortState = { column: string; direction: "asc" | "desc" } | null;

/** A table with sorting, row selection and custom cells. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  selectable = false,
  selectedKeys,
  onSelectionChange,
  onRowClick,
  label,
  emptyMessage = "No rows",
  className,
}: DataTableProps<T>) {
  const [sort, setSort] = React.useState<SortState>(null);
  const [internalSelected, setInternalSelected] = React.useState<string[]>([]);
  const selected = new Set(selectedKeys ?? internalSelected);

  const setSelection = (keys: string[]) => {
    if (!selectedKeys) setInternalSelected(keys);
    onSelectionChange?.(keys);
  };

  const sorted = React.useMemo(() => {
    if (!sort) return rows;
    const column = columns.find((c) => c.id === sort.column);
    if (!column) return rows;
    const dir = sort.direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = column.accessor(a);
      const bv = column.accessor(b);
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv), undefined, { numeric: true }) * dir;
    });
  }, [rows, sort, columns]);

  const toggleSort = (id: string) => {
    setSort((prev) => {
      if (!prev || prev.column !== id) return { column: id, direction: "asc" };
      if (prev.direction === "asc") return { column: id, direction: "desc" };
      return null;
    });
  };

  const allKeys = sorted.map(rowKey);
  const allSelected = allKeys.length > 0 && allKeys.every((k) => selected.has(k));
  const someSelected = !allSelected && allKeys.some((k) => selected.has(k));

  return (
    <div className={cn("overflow-auto rounded-lg border bg-card", className)}>
      <table aria-label={label} className="w-full border-collapse text-sm">
        <thead className="sticky top-0 bg-card text-left text-xs text-muted-foreground">
          <tr className="border-b">
            {selectable && (
              <th className="w-9 px-3 py-2">
                <Checkbox
                  aria-label="Select all rows"
                  checked={someSelected && !allSelected ? "indeterminate" : allSelected}
                  onCheckedChange={(checked) => setSelection(checked === true ? allKeys : [])}
                />
              </th>
            )}
            {columns.map((c) => {
              const active = sort?.column === c.id;
              const Icon = !active ? ArrowUpDown : sort?.direction === "asc" ? ArrowUp : ArrowDown;
              return (
                <th
                  key={c.id}
                  scope="col"
                  aria-sort={active ? (sort?.direction === "asc" ? "ascending" : "descending") : undefined}
                  className={cn("px-3 py-2 font-medium", c.align === "right" && "text-right")}
                >
                  {c.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c.id)}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      {c.header}
                      <Icon className={cn("size-3", !active && "opacity-40")} aria-hidden />
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 && (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-3 py-8 text-center text-muted-foreground">
                {emptyMessage}
              </td>
            </tr>
          )}
          {sorted.map((row) => {
            const key = rowKey(row);
            const isSelected = selected.has(key);
            return (
              <tr
                key={key}
                aria-selected={selectable ? isSelected : undefined}
                onClick={() => onRowClick?.(row)}
                className={cn("border-b last:border-0", onRowClick && "cursor-pointer", "hover:bg-accent", isSelected && "bg-primary/10")}
              >
                {selectable && (
                  <td className="px-3 py-2">
                    <Checkbox
                      aria-label={`Select row ${key}`}
                      checked={isSelected}
                      onClick={(e: React.MouseEvent) => e.stopPropagation()}
                      onCheckedChange={(checked) =>
                        setSelection(checked === true ? [...selected, key] : [...selected].filter((k) => k !== key))
                      }
                    />
                  </td>
                )}
                {columns.map((c) => (
                  <td key={c.id} className={cn("px-3 py-2", c.align === "right" && "text-right tabular-nums")}>
                    {c.render ? c.render(row) : c.accessor(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
