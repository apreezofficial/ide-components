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
    <div className="login">
      {providers.length > 0 && (
        <>
          <div className="login__providers">
            {providers.map((p) => (
              <button
                key={p.id}
                type="button"
                className="login__provider"
                disabled={busy}
                onClick={() => attempt(p.id, p.run)}
              >
                <span className="login__provider-icon">{p.icon}</span>
                <span>{pending === p.id ? "Connecting…" : p.label}</span>
              </button>
            ))}
          </div>
          <div className="login__or" role="separator">
            <span>or with email</span>
          </div>
        </>
      )}

      <form className="login__form" onSubmit={handleSubmit} noValidate>
        {isSignUp && (
          <label className="login__field" htmlFor={nameId}>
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

        <label className="login__field" htmlFor={emailId}>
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

        <label className="login__field" htmlFor={passwordId}>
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
          <p className="login__error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="login__submit" disabled={busy}>
          {pending === "form" ? "Working…" : isSignUp ? "Create account" : "Sign in"}
        </button>
      </form>

      {allowSignUp && (
        <p className="login__switch">
          {isSignUp ? "Already have an account? " : "New here? "}
          <button
            type="button"
            className="login__link"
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
      <div className="login-page">
        <div className="login-page__card">
          <h2 className="login-page__title">{title}</h2>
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
