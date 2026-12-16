"use client";

import { Chrome, Facebook, Linkedin } from "lucide-react";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://api.growonlinestudio.in";
const BACKEND_ORIGIN = RAW_API_BASE.replace(/\/api\/v1\/?$/, "").replace(
  /\/+$/,
  "",
);

export default function SocialAuthButtons({ mode = "login" }) {
  const verb = mode === "register" ? "Sign up" : "Continue";

  function handleOAuth(provider) {
    if (typeof window === "undefined") return;
    const target = `${BACKEND_ORIGIN}/api/v1/auth/oauth/${provider}/start?backendBaseUrl=${encodeURIComponent(BACKEND_ORIGIN)}`;
    window.location.href = target;
  }

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={() => handleOAuth("google")}
        className="ds-btn w-full justify-center text-xs py-2.5"
      >
        <Chrome className="h-4 w-4" />
        <span>{verb} with Google</span>
      </button>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => handleOAuth("facebook")}
          className="ds-btn justify-center text-xs py-2.5"
        >
          <Facebook className="h-4 w-4" />
          <span>Facebook</span>
        </button>

        <button
          type="button"
          onClick={() => handleOAuth("linkedin")}
          className="ds-btn justify-center text-xs py-2.5"
        >
          <Linkedin className="h-4 w-4" />
          <span>LinkedIn</span>
        </button>
      </div>
    </div>
  );
}
