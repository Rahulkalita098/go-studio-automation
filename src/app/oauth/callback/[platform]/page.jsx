"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, AlertCircle } from "lucide-react";
import { exchangeSocialOAuthCode } from "@/lib/automationApi";
import { errorMessage } from "@/lib/api";

// Guards against React StrictMode double-invoking single-use OAuth codes in dev
const exchangedCodes = new Set();

export default function SocialOAuthCallbackPage() {
  const { platform } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState("");
  const [workspaceId, setWorkspaceId] = useState("");

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state") || "";
    const oauthError =
      searchParams.get("error_message") ||
      searchParams.get("error_description") ||
      searchParams.get("error");

    const [wid] = state.split(":");
    if (wid) setWorkspaceId(wid);

    if (oauthError) {
      setError(`OAuth cancelled or denied: ${oauthError}`);
      return;
    }

    if (!code || !wid) {
      setError("Missing authorization code or workspace state from OAuth provider.");
      return;
    }

    const dedupeKey = `${platform}:${code}`;
    if (exchangedCodes.has(dedupeKey)) return;
    exchangedCodes.add(dedupeKey);

    (async () => {
      try {
        const redirectUri = `${window.location.origin}/oauth/callback/${platform}`;
        await exchangeSocialOAuthCode(wid, platform, { code, redirectUri });
        router.replace(`/w/${wid}/social-accounts?connected=${platform}`);
      } catch (err) {
        exchangedCodes.delete(dedupeKey);
        setError(errorMessage(err));
      }
    })();
  }, [platform, searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="ds-panel max-w-md w-full p-6 text-center space-y-4">
        {error ? (
          <>
            <AlertCircle
              className="h-8 w-8 mx-auto"
              style={{ color: "var(--c-err)" }}
            />
            <h1 className="text-lg font-semibold">Connection Failed</h1>
            <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              {error}
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              {workspaceId ? (
                <Link
                  href={`/w/${workspaceId}/social-accounts`}
                  className="ds-btn ds-btn-primary text-xs"
                >
                  Back to Social Channels
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="ds-btn ds-btn-primary text-xs"
                >
                  Go Back
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <Loader2
              className="h-8 w-8 mx-auto animate-spin"
              style={{ color: "var(--accent-text)" }}
            />
            <h1 className="text-lg font-semibold">
              Connecting {String(platform || "").toUpperCase()}...
            </h1>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Exchanging OAuth token and fetching your connected Page &amp; account details.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
