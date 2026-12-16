"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import SocialAuthButtons from "@/components/auth/SocialAuthButtons";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await register({ fullName: name, email, password });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.detail ||
          "Could not create account.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ds-panel w-full p-6 sm:p-8 space-y-6">
      <div className="space-y-2 text-center">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl mx-auto ds-well">
          <Sparkles
            className="h-5 w-5"
            style={{ color: "var(--accent-text)" }}
          />
        </div>
        <h1 className="text-3xl">Create your GO Studio account</h1>
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          Set up brand memory, weekly autopilot, and multi-channel publishing in
          minutes.
        </p>
      </div>

      <SocialAuthButtons mode="register" onNotice={setNotice} />

      <div className="relative flex items-center py-0.5">
        <div
          className="flex-grow border-t"
          style={{ borderColor: "var(--border)" }}
        />
        <span
          className="px-3 text-xs whitespace-nowrap"
          style={{ color: "var(--muted)" }}
        >
          or register with email
        </span>
        <div
          className="flex-grow border-t"
          style={{ borderColor: "var(--border)" }}
        />
      </div>

      {notice && (
        <div
          className="ds-well p-3 text-xs leading-relaxed"
          style={{
            color: "var(--c-info)",
            borderColor: "color-mix(in srgb, var(--c-info) 35%, transparent)",
          }}
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          className="ds-well p-3 text-xs leading-relaxed"
          style={{
            color: "var(--c-err)",
            borderColor: "color-mix(in srgb, var(--c-err) 35%, transparent)",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            className="block text-xs font-medium"
            style={{ color: "var(--muted)" }}
          >
            Full name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Rahul Kalita"
            className="ds-input"
          />
        </div>

        <div className="space-y-1.5">
          <label
            className="block text-xs font-medium"
            style={{ color: "var(--muted)" }}
          >
            Email address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@growonlinestudio.in"
            className="ds-input"
          />
        </div>

        <div className="space-y-1.5">
          <label
            className="block text-xs font-medium"
            style={{ color: "var(--muted)" }}
          >
            Password
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="ds-input"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="ds-btn ds-btn-primary w-full py-2.5"
        >
          {loading ? "Creating account..." : "Create account"}{" "}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="text-center text-xs" style={{ color: "var(--muted)" }}>
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium underline"
          style={{ color: "var(--accent-text)" }}
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
