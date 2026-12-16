import Link from "next/link";
import {
  Sparkles,
  Bot,
  Layers,
  CalendarCheck,
  ShieldCheck,
  ArrowRight,
  Quote,
} from "lucide-react";
import MarketingNavbar from "@/components/marketing/MarketingNavbar";
import MarketingFooter from "@/components/marketing/MarketingFooter";
import SetupStepsSection from "@/components/marketing/SetupStepsSection";
import { DEFAULT_PRICING_PLANS } from "@/lib/pricingConfig";

const TESTIMONIALS = [
  {
    quote:
      "We used to juggle freelancers for captions, graphics, and scheduling. Now one AI drafts our weekly campaigns using our actual menu and promos.",
    author: "Rohan Das",
    role: "Founder, Roast & Co.",
  },
  {
    quote:
      "Having brand memory, visuals, and multi-platform scheduling under one roof cut our weekly content prep from hours down to minutes.",
    author: "Ananya Sharma",
    role: "Growth Lead, NorthEast Crafts",
  },
  {
    quote:
      "The approval queue gives us full control before anything goes live, while autopilot keeps our channels consistent every single week.",
    author: "Vikram Nair",
    role: "Managing Partner, Elevate Digital",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4">
        {/* 1. GEMINI-INSPIRED HERO HEADER */}
        <section className="pt-12 pb-16 text-center">
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 ds-sm px-3.5 py-1.5 rounded-full text-xs font-medium">
              <Sparkles
                className="h-3.5 w-3.5"
                style={{ color: "var(--accent-text)" }}
              />
              <span>Autonomous Social Media Automation Engine</span>
            </div>

            <h1 className="text-4xl sm:text-6xl leading-[1.08] tracking-tight">
              One AI for everything.{" "}
              <span style={{ color: "var(--accent-text)" }}>
                Forget the social team.
              </span>
            </h1>

            <p
              className="text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
              style={{ color: "var(--muted)" }}
            >
              Plan weekly campaigns, generate on-brand visuals and Reels,
              remember your business rules with RAG, and publish across social
              channels automatically.
            </p>

            {/* Gemini-style prompt preview bar */}
            <div className="mx-auto max-w-2xl pt-2">
              <div className="ds-panel p-2.5 sm:p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3 px-2 py-1">
                  <Bot
                    className="h-5 w-5 shrink-0"
                    style={{ color: "var(--accent-text)" }}
                  />
                  <span className="text-sm" style={{ color: "var(--muted)" }}>
                    “Draft 5 posts for this week’s weekend launch using our
                    brand offers and create visuals.”
                  </span>
                </div>
                <Link
                  href="/register"
                  className="ds-btn ds-btn-primary shrink-0 rounded-xl"
                >
                  Try Autopilot <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/how-to-setup" className="ds-btn">
                How to Setup
              </Link>
              <Link href="/pricing" className="ds-btn">
                View Pricing
              </Link>
            </div>
          </div>
        </section>

        {/* 2. ABOUT SECTION — ONE AI FOR EVERYTHING */}
        <section id="about" className="py-14">
          <div className="ds-panel p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="pill" style={{ color: "var(--accent-text)" }}>
                Why Autopilot.ai
              </span>
              <h2 className="text-3xl sm:text-4xl">
                Social media automated—forget a social media team, use one AI
                for everything.
              </h2>
              <p
                className="text-sm sm:text-base leading-relaxed"
                style={{ color: "var(--muted)" }}
              >
                Traditional workflows scatter copywriters, designers, editors,
                and schedulers across disconnected tools. Autopilot.ai unifies
                your brand memory, content generation, image & video studio,
                approval queue, and multi-channel publishing into one calm,
                automated system.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link href="/about" className="ds-btn">
                  More About Us
                </Link>
                <Link href="/how-to-setup" className="ds-btn ds-btn-primary">
                  Start Setup
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div className="ds-well p-4 flex items-start gap-3.5">
                <Layers
                  className="h-5 w-5 mt-0.5 shrink-0"
                  style={{ color: "var(--accent-text)" }}
                />
                <div>
                  <p className="font-medium text-sm">Brand-Aware Memory</p>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: "var(--muted)" }}
                  >
                    Grounds every post in your actual products, pricing, and
                    approved tone.
                  </p>
                </div>
              </div>
              <div className="ds-well p-4 flex items-start gap-3.5">
                <CalendarCheck
                  className="h-5 w-5 mt-0.5 shrink-0"
                  style={{ color: "var(--accent-text)" }}
                />
                <div>
                  <p className="font-medium text-sm">
                    Weekly Autopilot + Approval
                  </p>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: "var(--muted)" }}
                  >
                    Auto-drafts batches on schedule while keeping final sign-off
                    in your hands.
                  </p>
                </div>
              </div>
              <div className="ds-well p-4 flex items-start gap-3.5">
                <ShieldCheck
                  className="h-5 w-5 mt-0.5 shrink-0"
                  style={{ color: "var(--accent-text)" }}
                />
                <div>
                  <p className="font-medium text-sm">
                    Multi-Tenant & Role-Ready
                  </p>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: "var(--muted)" }}
                  >
                    Isolated workspaces, usage quotas, and admin controls built
                    in.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. HOW TO SETUP */}
        <SetupStepsSection />

        {/* 4. PRICING (Admin-editable with RBAC coming next) */}
        <section id="pricing" className="py-16">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="pill" style={{ color: "var(--accent-text)" }}>
              Simple, Transparent Plans
            </span>
            <h2 className="text-3xl sm:text-4xl">
              Pricing that scales with your automation
            </h2>
            <p
              className="text-sm sm:text-base"
              style={{ color: "var(--muted)" }}
            >
              Start on the free tier and upgrade as your weekly campaign volume
              grows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEFAULT_PRICING_PLANS.map((plan) => (
              <div
                key={plan.id}
                className="ds-panel p-6 flex flex-col justify-between gap-6"
                style={
                  plan.featured
                    ? {
                        borderColor: "var(--accent)",
                        boxShadow:
                          "0 0 0 2px color-mix(in srgb, var(--accent) 25%, transparent)",
                      }
                    : undefined
                }
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl">{plan.name}</h3>
                    <span
                      className="pill"
                      style={{
                        color: plan.featured
                          ? "var(--accent-text)"
                          : "var(--muted)",
                      }}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-4xl font-medium">
                      {plan.priceLabel}
                    </span>
                    <span className="text-sm" style={{ color: "var(--muted)" }}>
                      {plan.cadence}
                    </span>
                  </div>

                  <p className="text-sm" style={{ color: "var(--muted)" }}>
                    {plan.description}
                  </p>

                  <div className="ds-well p-3.5 space-y-1.5 text-xs font-medium">
                    <p>{plan.limits.images}</p>
                    <p>{plan.limits.carousels}</p>
                    <p>{plan.limits.videos}</p>
                  </div>

                  <ul className="space-y-2 text-sm">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <span style={{ color: "var(--c-ok)" }}>•</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.ctaHref}
                  className={
                    plan.featured
                      ? "ds-btn ds-btn-primary w-full"
                      : "ds-btn w-full"
                  }
                >
                  {plan.ctaLabel}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 5. TESTIMONIALS */}
        <section className="py-14">
          <div className="mb-8 space-y-2">
            <span className="pill" style={{ color: "var(--accent-text)" }}>
              Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl">
              Trusted by builders running lean teams
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.author}
                className="ds-panel p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <Quote
                    className="h-5 w-5"
                    style={{ color: "var(--accent-text)" }}
                  />
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--text)" }}
                  >
                    “{item.quote}”
                  </p>
                </div>
                <div
                  className="pt-3 border-t"
                  style={{ borderColor: "var(--border)" }}
                >
                  <p className="text-sm font-medium">{item.author}</p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {item.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
