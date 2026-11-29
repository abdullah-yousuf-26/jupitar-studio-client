"use client";

import { useState } from "react";
import { toast } from "sonner";

type GoogleSignInButtonProps = {
  mode: "login" | "register";
};

function getCallbackUrl(mode: GoogleSignInButtonProps["mode"]) {
  const origin = window.location.origin;
  const home = new URL("/", origin);

  if (mode === "register") return home.href;

  const requested = new URLSearchParams(window.location.search).get("returnTo");
  if (!requested?.startsWith("/")) return home.href;

  try {
    const destination = new URL(requested, origin);
    return destination.origin === origin ? destination.href : home.href;
  } catch {
    return home.href;
  }
}

export default function GoogleSignInButton({ mode }: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleGoogleSignIn() {
    if (loading) return;
    setLoading(true);

    try {
      const response = await fetch("/api/auth/sign-in/social", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          callbackURL: getCallbackUrl(mode),
          disableRedirect: true,
        }),
      });

      if (!response.ok) {
        throw new Error("Couldn’t start Google sign-in. Please try again.");
      }

      const data = await response.json();
      if (typeof data?.url !== "string") {
        throw new Error("The sign-in server did not return a Google URL.");
      }

      const googleUrl = new URL(data.url);
      if (googleUrl.origin !== "https://accounts.google.com") {
        throw new Error("The sign-in server returned an unexpected destination.");
      }

      window.location.assign(googleUrl.href);
    } catch (error) {
      setLoading(false);
      toast.error(
        error instanceof Error ? error.message : "Couldn’t start Google sign-in.",
      );
    }
  }

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={loading}
      aria-busy={loading}
      className="inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-full border border-[var(--border)] bg-[var(--page)] px-6 py-3 font-semibold text-[var(--text)] hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:cursor-wait disabled:opacity-70"
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 48 48"
        className="size-5 shrink-0"
      >
        <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z" />
        <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20.4 20.4 0 0 0 24 44z" />
        <path fill="#FBBC05" d="M12.6 27.5a12 12 0 0 1 0-7.1v-5.3H5.8a20 20 0 0 0 0 17.7l6.8-5.3z" />
        <path fill="#EA4335" d="M24 12.1c3 0 5.6 1 7.7 3l5.8-5.8C34 6 29.5 4 24 4A20.4 20.4 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12.1 24 12.1z" />
      </svg>

      <span>{loading ? "Opening Google…" : "Continue with Google"}</span>
    </button>
  );
}
