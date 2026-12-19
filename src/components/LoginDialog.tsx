import { useEffect, useId, useState, type FormEvent } from "react";
import { Modal } from "./Overlay";

export interface LoginValues {
  email: string;
  password: string;
}

export interface LoginDialogProps {
  open: boolean;
  onClose: () => void;
  /**
   * Called with the entered values. The component sends nothing itself: your
   * code decides what happens. Throw an Error to show its message.
   * Close the dialog from the parent once sign-in succeeds.
   */
  onSubmit: (values: LoginValues) => Promise<void> | void;
  /** Dialog title. Default "Sign in". */
  title?: string;
  /** Minimum password length checked before onSubmit. Default 8. */
  minPasswordLength?: number;
}

/** Returns a message for an invalid form, or null when it is fine. */
export function validateLogin(values: LoginValues, minPasswordLength = 8): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    return "Enter a valid email address.";
  }
  if (values.password.length < minPasswordLength) {
    return `Password must be at least ${minPasswordLength} characters.`;
  }
  return null;
}

/** A sign-in form in a dialog, with validation, a pending state and error messages. */
export function LoginDialog({
  open,
  onClose,
  onSubmit,
  title = "Sign in",
  minPasswordLength = 8,
}: LoginDialogProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const emailId = useId();
  const passwordId = useId();

  // A fresh form each time the dialog opens.
  useEffect(() => {
    if (open) {
      setError(null);
      setPending(false);
    }
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const values = { email: email.trim(), password };
    const problem = validateLogin(values, minPasswordLength);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setPending(true);
    try {
      await onSubmit(values);
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed. Try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title} width={380}>
      <form className="login" onSubmit={handleSubmit} noValidate>
        <label className="login__field" htmlFor={emailId}>
          <span>Email</span>
          <input
            id={emailId}
            data-autofocus
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={pending}
            required
          />
        </label>

        <label className="login__field" htmlFor={passwordId}>
          <span>Password</span>
          <input
            id={passwordId}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={pending}
            required
          />
        </label>

        {error && (
          <p className="login__error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="login__submit" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </Modal>
  );
}
