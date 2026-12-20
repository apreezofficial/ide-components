import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { Modal } from "./Overlay";

export type LoginMode = "sign-in" | "sign-up";

export interface LoginValues {
  email: string;
  password: string;
  /** Only set in sign-up mode. */
  name?: string;
  mode: LoginMode;
}

export interface AuthProvider {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Runs the provider's own sign-in. Throw an Error to show its message. */
  run: () => Promise<void> | void;
}

export interface LoginFormProps {
  /**
   * Called with the entered values. The component sends nothing itself: your
   * code decides what happens. Throw an Error to show its message.
   */
  onSubmit: (values: LoginValues) => Promise<void> | void;
  /** Buttons above the form, such as GitHub or Google. */
  providers?: AuthProvider[];
  /** Start in sign-in or sign-up mode. Default "sign-in". */
  defaultMode?: LoginMode;
  /** Allow switching between sign-in and sign-up. Default true. */
  allowSignUp?: boolean;
  /** Minimum password length checked before onSubmit. Default 8. */
  minPasswordLength?: number;
}

export interface LoginDialogProps extends LoginFormProps {
  open: boolean;
  onClose: () => void;
  /** Dialog title. Default "Sign in". */
  title?: string;
  /** "modal" shows a dialog over the page; "page" fills its container. Default "modal". */
  variant?: "modal" | "page";
}

/** Returns a message for an invalid form, or null when it is fine. */
export function validateLogin(
  values: { email: string; password: string; name?: string },
  minPasswordLength = 8,
  mode: LoginMode = "sign-in",
): string | null {
  if (mode === "sign-up" && !values.name?.trim()) return "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    return "Enter a valid email address.";
  }
  if (values.password.length < minPasswordLength) {
    return `Password must be at least ${minPasswordLength} characters.`;
  }
  return null;
}

/** The sign-in form itself: providers, sign-up mode, validation and errors. */
export function LoginForm({
  onSubmit,
  providers = [],
  defaultMode = "sign-in",
  allowSignUp = true,
  minPasswordLength = 8,
}: LoginFormProps) {
  const [mode, setMode] = useState<LoginMode>(defaultMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();

  const busy = pending !== null;
  const isSignUp = mode === "sign-up";

  const attempt = async (key: string, task: () => Promise<void> | void) => {
    if (busy) return;
    setError(null);
    setPending(key);
    try {
      await task();
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed. Try again.");
    } finally {
      setPending(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const values: LoginValues = { name: name.trim(), email: email.trim(), password, mode };
    const problem = validateLogin(values, minPasswordLength, mode);
    if (problem) {
      setError(problem);
      return;
    }
    attempt("form", () => onSubmit(values));
  };

  return (
    <div className="flex flex-col gap-3">
      {providers.length > 0 && (
        <>
          <div className="flex shrink-0 flex-col gap-2">
            {providers.map((p) => (
              <button
                key={p.id}
                type="button"
                className="flex h-10 shrink-0 cursor-pointer items-center gap-3 rounded-xl border bg-card/60 px-3.5 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-accent disabled:cursor-default disabled:opacity-60"
                disabled={busy}
                onClick={() => attempt(p.id, p.run)}
              >
                <span className="inline-flex w-[18px] justify-center">{p.icon}</span>
                <span>{pending === p.id ? "Connecting…" : p.label}</span>
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2.5 py-1 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border before:content-[''] after:h-px after:flex-1 after:bg-border after:content-['']" role="separator">
            <span>or with email</span>
          </div>
        </>
      )}

      <form className="flex flex-col gap-3" onSubmit={handleSubmit} noValidate>
        {isSignUp && (
          <label className="flex flex-col gap-1.5 text-sm [&_input]:h-9 [&_input]:rounded-md [&_input]:border [&_input]:border-input [&_input]:bg-background [&_input]:px-3 [&_input]:text-sm [&_input]:text-foreground [&_input]:outline-none [&_input:focus-visible]:ring-2 [&_input:focus-visible]:ring-ring [&_input:disabled]:opacity-60" htmlFor={nameId}>
            <span>Name</span>
            <input
              id={nameId}
              data-autofocus
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={busy}
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5 text-sm [&_input]:h-9 [&_input]:rounded-md [&_input]:border [&_input]:border-input [&_input]:bg-background [&_input]:px-3 [&_input]:text-sm [&_input]:text-foreground [&_input]:outline-none [&_input:focus-visible]:ring-2 [&_input:focus-visible]:ring-ring [&_input:disabled]:opacity-60" htmlFor={emailId}>
          <span>Email</span>
          <input
            id={emailId}
            data-autofocus={!isSignUp || undefined}
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={busy}
            required
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm [&_input]:h-9 [&_input]:rounded-md [&_input]:border [&_input]:border-input [&_input]:bg-background [&_input]:px-3 [&_input]:text-sm [&_input]:text-foreground [&_input]:outline-none [&_input:focus-visible]:ring-2 [&_input:focus-visible]:ring-ring [&_input:disabled]:opacity-60" htmlFor={passwordId}>
          <span>Password</span>
          <input
            id={passwordId}
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={busy}
            required
          />
        </label>

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="mt-1 h-9 w-full cursor-pointer rounded-md bg-primary text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-default disabled:opacity-60" disabled={busy}>
          {pending === "form" ? "Working…" : isSignUp ? "Create account" : "Sign in"}
        </button>
      </form>

      {allowSignUp && (
        <p className="text-center text-sm text-muted-foreground">
          {isSignUp ? "Already have an account? " : "New here? "}
          <button
            type="button"
            className="cursor-pointer bg-transparent p-0 text-primary underline underline-offset-4"
            onClick={() => {
              setMode(isSignUp ? "sign-in" : "sign-up");
              setError(null);
            }}
          >
            {isSignUp ? "Sign in" : "Create an account"}
          </button>
        </p>
      )}
    </div>
  );
}

/** A sign-in form in a dialog, or on a page with variant="page". It sends nothing itself. */
export function LoginDialog({ open, onClose, title = "Sign in", variant = "modal", ...form }: LoginDialogProps) {
  // A fresh form each time the dialog opens.
  const [session, setSession] = useState(0);
  useEffect(() => {
    if (open) setSession((s) => s + 1);
  }, [open]);

  if (variant === "page") {
    if (!open) return null;
    return (
      <div className="flex min-h-full items-start justify-center bg-background px-4 py-12">
        <div className="w-full max-w-sm rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">{title}</h2>
          <LoginForm key={session} {...form} />
        </div>
      </div>
    );
  }

  return (
    <Modal open={open} onClose={onClose} title={title} width={380}>
      <LoginForm key={session} {...form} />
    </Modal>
  );
}
