import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/* ----- IconButton: icon-only action with a required accessible name ----- */

export interface IconButtonProps
  extends Omit<React.ComponentProps<"button">, "children" | "ref">,
    VariantProps<typeof buttonVariants> {
  /** The icon to draw. */
  icon: React.ReactNode;
  /** Accessible name, also shown as the tooltip. Required, since there is no visible text. */
  label: string;
  /** Show the tooltip. Default true. */
  tooltip?: boolean;
}

export function IconButton({
  icon,
  label,
  tooltip = true,
  variant = "ghost",
  size = "icon-sm",
  className,
  ...props
}: IconButtonProps) {
  // A native button takes the tooltip's ref. The shadcn Button is a plain
  // function component in React 18, so it cannot receive one.
  const button = (
    <button
      type="button"
      aria-label={label}
      className={cn(buttonVariants({ variant, size }), className)}
      {...(props as React.ComponentProps<"button">)}
    >
      {icon}
    </button>
  );
  if (!tooltip) return button;
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/* ----- Spinner: indeterminate loading indicator ----- */

export interface SpinnerProps extends React.ComponentProps<"span"> {
  size?: "sm" | "md" | "lg";
  /** Screen-reader text. Default "Loading". */
  label?: string;
}

const SPINNER_SIZE = { sm: "size-3", md: "size-4", lg: "size-6" } as const;

export function Spinner({ size = "md", label = "Loading", className, ...props }: SpinnerProps) {
  return (
    <span role="status" className={cn("inline-flex", className)} {...props}>
      <Loader2 className={cn("animate-spin text-muted-foreground", SPINNER_SIZE[size])} aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/* ----- Text: consistent type scale ----- */

export interface TextProps extends React.ComponentProps<"p"> {
  variant?: "body" | "muted" | "small" | "caption" | "code";
  as?: "p" | "span" | "div";
}

const TEXT_CLASS = {
  body: "text-sm text-foreground",
  muted: "text-sm text-muted-foreground",
  small: "text-xs text-foreground",
  caption: "text-[11px] uppercase tracking-wide text-muted-foreground",
  code: "font-mono text-[13px] text-foreground",
} as const;

export function Text({ variant = "body", as: Tag = "p", className, ...props }: TextProps) {
  return <Tag className={cn(TEXT_CLASS[variant], className)} {...props} />;
}

/* ----- Form fields: a control with its label and optional help text ----- */

interface FieldShellProps {
  label: string;
  description?: string;
  children: React.ReactNode;
}

function FieldShell({ label, description, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
      {description && <span className="text-xs text-muted-foreground">{description}</span>}
    </div>
  );
}

export interface SelectFieldOption {
  value: string;
  label: string;
}

export interface SelectFieldProps {
  label: string;
  options: SelectFieldOption[];
  value: string;
  onValueChange: (value: string) => void;
  description?: string;
  placeholder?: string;
  id?: string;
}

/** Dropdown selection with a label. */
export function SelectField({ label, options, value, onValueChange, description, placeholder, id }: SelectFieldProps) {
  const labelFor = (v: string | null) => options.find((o) => o.value === v)?.label ?? placeholder ?? "";
  return (
    <FieldShell label={label} description={description}>
      <Select value={value} onValueChange={(v) => v && onValueChange(v)}>
        <SelectTrigger id={id} className="w-full" aria-label={label}>
          <SelectValue>{labelFor(value)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}

export interface SwitchFieldProps {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

/** A labelled on/off toggle for settings. */
export function SwitchField({ label, description, checked, onCheckedChange, disabled }: SwitchFieldProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 flex-col">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
      </div>
      <Switch
        checked={checked}
        onCheckedChange={(v: boolean) => onCheckedChange(v)}
        disabled={disabled}
        aria-label={label}
      />
    </div>
  );
}

export interface RadioFieldProps {
  label: string;
  options: SelectFieldOption[];
  value: string;
  onValueChange: (value: string) => void;
  description?: string;
}

/** Single choice from a small set, shown as a list of radio buttons. */
export function RadioField({ label, options, value, onValueChange, description }: RadioFieldProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium text-foreground">{label}</legend>
      {description && <span className="text-xs text-muted-foreground">{description}</span>}
      <RadioGroup value={value} onValueChange={(v) => v != null && onValueChange(v)} className="gap-2">
        {options.map((o) => (
          <label key={o.value} className="flex cursor-pointer items-center gap-2 text-sm">
            <RadioGroupItem value={o.value} />
            {o.label}
          </label>
        ))}
      </RadioGroup>
    </fieldset>
  );
}

export interface SliderFieldProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  description?: string;
  /** Show the current value next to the label. Default true. */
  showValue?: boolean;
}

/** Numeric setting with a slider. */
export function SliderField({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  description,
  showValue = true,
}: SliderFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-foreground">{label}</span>
        {showValue && <span className="tabular-nums text-muted-foreground">{value}</span>}
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v: number | readonly number[]) => {
          const next = Array.isArray(v) ? v[0] : (v as number);
          if (typeof next === "number") onValueChange(next);
        }}
        aria-label={label}
      />
      {description && <span className="text-xs text-muted-foreground">{description}</span>}
    </div>
  );
}

/* ----- ProgressBar: determinate task progress ----- */

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}

export function ProgressBar({ value, max = 100, label, className }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {label && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{label}</span>
          <span className="tabular-nums">{Math.round(pct)}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full bg-primary transition-[width] duration-200" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ----- UserAvatar: a person with a photo or initials ----- */

export interface UserAvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "default" | "lg";
  className?: string;
}

export function UserAvatar({ name, src, size = "default", className }: UserAvatarProps) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
  return (
    <Avatar size={size} className={className} title={name}>
      {src && <AvatarImage src={src} alt={name} />}
      <AvatarFallback>{initials || "?"}</AvatarFallback>
    </Avatar>
  );
}

// Re-exports so consumers import every Level 1 primitive from one place.
export { Badge } from "@/components/ui/badge";
export { Kbd, KbdGroup } from "@/components/ui/kbd";
export { Skeleton } from "@/components/ui/skeleton";
export { Progress, ProgressTrack, ProgressIndicator } from "@/components/ui/progress";
export { Switch } from "@/components/ui/switch";
export { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
export { Slider } from "@/components/ui/slider";
export { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
export { Separator } from "@/components/ui/separator";
export { Label } from "@/components/ui/label";
export { Input } from "@/components/ui/input";
export { Textarea } from "@/components/ui/textarea";
export { Checkbox } from "@/components/ui/checkbox";
export { ScrollArea } from "@/components/ui/scroll-area";
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";
export { Button } from "@/components/ui/button";
