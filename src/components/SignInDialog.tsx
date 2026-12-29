import { useEffect, useRef, useState, type FormEvent } from "react";
import { rememberReturn } from "../lib/drafts";
import { supabase } from "../lib/supabase";

const siteUrl = new URL(import.meta.env.BASE_URL, window.location.origin).href;

export default function SignInDialog({
  returnTo,
  initialError,
  onClose,
}: {
  returnTo: string;
  initialError: string | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState(initialError ?? "");

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const signInWithGoogle = async () => {
    if (!supabase) return;
    setError("");
    if (returnTo) rememberReturn(returnTo);
    const { error: failure } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: siteUrl },
    });
    if (failure) setError("We couldn't open Google sign-in. Please try again.");
  };

  const sendLink = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setStatus("sending");
    setError("");
    if (returnTo) rememberReturn(returnTo);
    const { error: failure } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: siteUrl },
    });
    if (failure) {
      setStatus("idle");
      setError(
        failure.status === 429
          ? "Too many login emails were requested. Please wait a while and try again."
          : "We couldn't send the email. Check the address and try again.",
      );
      return;
    }
    setStatus("sent");
  };

  return (
    <dialog
      ref={dialogRef}
      className="sign-in-dialog"
      aria-labelledby="sign-in-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {status === "sent" ? (
        <div role="status">
          <h2 id="sign-in-title">Check your email</h2>
          <p>
            We sent a login link to <strong>{email.trim()}</strong>. Open it on this device to
            continue where you left off.
          </p>
        </div>
      ) : (
        <form onSubmit={sendLink}>
          <h2 id="sign-in-title">Sign in to save</h2>
          <p>Keep your invitations in your account and edit them any time.</p>
          <button className="google-button" type="button" onClick={signInWithGoogle}>
            <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            Continue with Google
          </button>
          <p className="dialog-divider">{"or we'll email you a login link"}</p>
          <label>
            <span>Email address</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          {error && <p className="dialog-error" role="alert">{error}</p>}
          <button className="primary-cta" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Email me a login link"}
          </button>
          <p className="dialog-terms">
            By continuing you agree to our{" "}
            <a href="/terms" target="_blank">
              terms
            </a>{" "}
            and{" "}
            <a href="/privacy" target="_blank">
              privacy policy
            </a>
            .
          </p>
        </form>
      )}
      <button className="dialog-close" type="button" onClick={onClose}>
        Close
      </button>
    </dialog>
  );
}
