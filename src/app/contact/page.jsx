"use client";

import { useState } from "react";
import { Mail, MessageSquare, MapPin, Send, CheckCircle2 } from "lucide-react";
import MarketingNavbar from "@/components/marketing/MarketingNavbar";
import MarketingFooter from "@/components/marketing/MarketingFooter";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "General & Onboarding",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <span className="pill" style={{ color: "var(--accent-text)" }}>
                Contact Us
              </span>
              <h1 className="text-4xl">
                Let’s talk about your automation workflow
              </h1>
              <p
                className="text-sm sm:text-base"
                style={{ color: "var(--muted)" }}
              >
                Questions about onboarding, multi-brand agency plans, social
                channel setup, or custom requirements? Drop us a note.
              </p>
            </div>

            <div className="space-y-3">
              <div className="ds-panel p-4 flex items-center gap-3.5">
                <div className="ds-well p-2.5">
                  <Mail
                    className="h-4 w-4"
                    style={{ color: "var(--accent-text)" }}
                  />
                </div>
                <div>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    Support Email
                  </p>
                  <p className="text-sm font-medium">hello@autopilot.ai</p>
                </div>
              </div>

              <div className="ds-panel p-4 flex items-center gap-3.5">
                <div className="ds-well p-2.5">
                  <MessageSquare
                    className="h-4 w-4"
                    style={{ color: "var(--accent-text)" }}
                  />
                </div>
                <div>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    Agency & Onboarding
                  </p>
                  <p className="text-sm font-medium">
                    Dedicated setup assistance
                  </p>
                </div>
              </div>

              <div className="ds-panel p-4 flex items-center gap-3.5">
                <div className="ds-well p-2.5">
                  <MapPin
                    className="h-4 w-4"
                    style={{ color: "var(--accent-text)" }}
                  />
                </div>
                <div>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    Studio Base
                  </p>
                  <p className="text-sm font-medium">Guwahati, Assam, India</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="ds-panel p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <CheckCircle2
                    className="h-10 w-10 mx-auto"
                    style={{ color: "var(--c-ok)" }}
                  />
                  <h2 className="text-2xl">Message received</h2>
                  <p
                    className="text-sm max-w-md mx-auto"
                    style={{ color: "var(--muted)" }}
                  >
                    Thanks for reaching out, {form.name || "friend"}. We’ve
                    noted your inquiry under <strong>{form.topic}</strong> and
                    will get back to you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        name: "",
                        email: "",
                        topic: "General & Onboarding",
                        message: "",
                      });
                    }}
                    className="ds-btn"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="text-2xl">Send a message</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium"
                        style={{ color: "var(--muted)" }}
                      >
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Rahul Kalita"
                        className="ds-input"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium"
                        style={{ color: "var(--muted)" }}
                      >
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        placeholder="you@company.com"
                        className="ds-input"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium"
                      style={{ color: "var(--muted)" }}
                    >
                      Topic
                    </label>
                    <select
                      value={form.topic}
                      onChange={(e) =>
                        setForm({ ...form, topic: e.target.value })
                      }
                      className="ds-input"
                    >
                      <option>General & Onboarding</option>
                      <option>Agency & Multi-Brand Pricing</option>
                      <option>Social Channel Integrations</option>
                      <option>Technical Support</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium"
                      style={{ color: "var(--muted)" }}
                    >
                      How can we help?
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      placeholder="Tell us about your brand, channels, or questions..."
                      className="ds-input"
                    />
                  </div>

                  <button type="submit" className="ds-btn ds-btn-primary">
                    Send Message <Send className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
