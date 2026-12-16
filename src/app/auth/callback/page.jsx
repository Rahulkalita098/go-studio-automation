"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, AlertCircle } from "lucide-react";

function CallbackContent() {
  const searchParams = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const err = searchParams.get("error");
    if (err) {
      setError(err);
      return;
    }
    // Full navigation ensures AuthProvider runs refreshOnce() with the new httpOnly cookie
    window.location.replace("/dashboard");
  }, [searchParams]);

  if (error) {
    return (
      <div className="ds-panel max-w-md w-full p-7 text-center space-y-4">
        <AlertCircle
          className="h-9 w-9 mx-auto"
          style={{ color: "var(--c-err)" }}
        />
        <h1 className="text-2xl">Sign-in issue</h1>
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          {error}
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link href="/login" className="ds-btn ds-btn-primary text-xs">
            Back to Sign In
          </Link>
          <Link href="/register" className="ds-btn text-xs">
            Register
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ds-panel max-w-md w-full p-7 text-center space-y-3">
      <Loader2
        className="h-7 w-7 mx-auto animate-spin"
        style={{ color: "var(--accent-text)" }}
      />
      <p className="text-sm font-medium">
        Completing your GO Studio sign-in...
      </p>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Suspense
        fallback={
          <div
            className="ds-panel max-w-md w-full p-7 text-center text-sm"
            style={{ color: "var(--muted)" }}
          >
            Loading...
          </div>
        }
      >
        <CallbackContent />
      </Suspense>
    </div>
  );
}
