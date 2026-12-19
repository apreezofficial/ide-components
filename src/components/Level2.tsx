import * as React from "react";
import { ChevronRight } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ----- ConfirmDialog: a question that must be answered before an action runs ----- */

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Style the confirm button as destructive, for deletes and discards. */
  destructive?: boolean;
  onConfirm: () => void;
}

/** A modal that cannot be dismissed by clicking outside. The user must choose. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Continue",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/* ----- ContextMenu: right-click actions from a simple list ----- */

export interface ContextMenuAction {
  id: string;
  label: string;
  hint?: string;
  danger?: boolean;
  disabled?: boolean;
  separatorBefore?: boolean;
  run: () => void;
}

export interface ContextMenuFieldProps {
  actions: ContextMenuAction[];
  children: React.ReactElement;
}

/** Wraps any element and opens the actions on right-click. */
export function ActionContextMenu({ actions, children }: ContextMenuFieldProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger render={children} />
      <ContextMenuContent className="w-52">
        {actions.map((a) => (
          <React.Fragment key={a.id}>
            {a.separatorBefore && <ContextMenuSeparator />}
            <ContextMenuItem
              disabled={a.disabled}
              variant={a.danger ? "destructive" : "default"}
              onClick={a.run}
            >
              {a.label}
              {a.hint && <span className="ml-auto text-xs text-muted-foreground">{a.hint}</span>}
            </ContextMenuItem>
          </React.Fragment>
        ))}
      </ContextMenuContent>
    </ContextMenu>
  );
}

/* ----- Accordion: collapsible sections ----- */

export interface AccordionSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface SectionsProps {
  sections: AccordionSection[];
  defaultOpen?: string[];
  /** Allow several sections open at once. Default true. */
  multiple?: boolean;
  className?: string;
}

/** Collapsible sections, such as the groups in an explorer or a settings page. */
export function Sections({ sections, defaultOpen = [], multiple = true, className }: SectionsProps) {
  return (
    <Accordion
      multiple={multiple}
      defaultValue={defaultOpen}
      className={cn("w-full", className)}
    >
      {sections.map((s) => (
        <AccordionItem key={s.id} value={s.id}>
          <AccordionTrigger>{s.title}</AccordionTrigger>
          <AccordionContent>{s.content}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

/* ----- Breadcrumbs: where you are in a path ----- */

export interface BreadcrumbSegment {
  id: string;
  label: string;
}

export interface PathBreadcrumbsProps {
  segments: BreadcrumbSegment[];
  onNavigate?: (segment: BreadcrumbSegment) => void;
  className?: string;
}

/** A file path as clickable segments. The last segment is the current location. */
export function PathBreadcrumbs({ segments, onNavigate, className }: PathBreadcrumbsProps) {
  return (
    <Breadcrumb className={className}>
      <BreadcrumbList className="text-xs">
        {segments.map((s, i) => {
          const last = i === segments.length - 1;
          return (
            <React.Fragment key={s.id}>
              <BreadcrumbItem>
                {last ? (
                  <BreadcrumbPage>{s.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    render={<button type="button" />}
                    onClick={() => onNavigate?.(s)}
                    className="cursor-pointer"
                  >
                    {s.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!last && <BreadcrumbSeparator>{<ChevronRight className="size-3" aria-hidden />}</BreadcrumbSeparator>}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/* ----- Combobox: a searchable dropdown ----- */

export interface ComboOption {
  value: string;
  label: string;
}

export interface ComboboxFieldProps {
  label: string;
  options: ComboOption[];
  value: string | null;
  onValueChange: (value: string | null) => void;
  placeholder?: string;
  emptyMessage?: string;
}

/** Type to filter a long list of options and pick one. */
export function ComboboxField({
  label,
  options,
  value,
  onValueChange,
  placeholder = "Search…",
  emptyMessage = "No matches",
}: ComboboxFieldProps) {
  const selected = options.find((o) => o.value === value) ?? null;
  return (
    <Combobox
      items={options}
      value={selected}
      onValueChange={(item: ComboOption | null) => onValueChange(item?.value ?? null)}
      itemToStringLabel={(item: ComboOption) => item.label}
    >
      <ComboboxInput placeholder={placeholder} aria-label={label} className="w-full" />
      <ComboboxContent>
        <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
        <ComboboxList>
          {(item: ComboOption) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

// Re-exports so consumers import every Level 2 piece from one place.
export { Toaster } from "@/components/ui/sonner";
export { toast } from "sonner";
export { Popover, PopoverContent, PopoverTrigger, PopoverTitle, PopoverDescription } from "@/components/ui/popover";
export { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from "@/components/ui/context-menu";
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
export { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
export { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
export { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
