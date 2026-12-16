import Link from "next/link";
import { ShieldAlert, ArrowRight } from "lucide-react";
import MarketingNavbar from "@/components/marketing/MarketingNavbar";
import MarketingFooter from "@/components/marketing/MarketingFooter";
import { DEFAULT_PRICING_PLANS } from "@/lib/pricingConfig";

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 pt-10 space-y-12">
        <section className="text-center max-w-3xl mx-auto space-y-3">
          <span className="pill" style={{ color: "var(--accent-text)" }}>
            Plans & Quotas
          </span>
          <h1 className="text-4xl sm:text-5xl">
            Predictable automation plans for solo brands and agencies
          </h1>
          <p className="text-sm sm:text-base" style={{ color: "var(--muted)" }}>
            Every tier includes AI drafting, brand memory, creative studio
            access, and scheduled multi-channel publishing within monthly
            generation limits.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEFAULT_PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className="ds-panel p-6 sm:p-7 flex flex-col justify-between gap-6"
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
                  <h2 className="text-2xl">{plan.name}</h2>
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

                <div className="ds-well p-4 space-y-1.5 text-xs font-medium">
                  <p>{plan.limits.images}</p>
                  <p>{plan.limits.carousels}</p>
                  <p>{plan.limits.videos}</p>
                </div>

                <ul className="space-y-2.5 text-sm">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <span style={{ color: "var(--c-ok)" }}>✓</span>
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
                {plan.ctaLabel} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </section>

        <section className="ds-well p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="h-4 w-4 mt-0.5 shrink-0"
              style={{ color: "var(--accent-text)" }}
            />
            <div>
              <p
                className="font-semibold text-sm"
                style={{ color: "var(--text)" }}
              >
                Admin RBAC Pricing Controls
              </p>
              <p style={{ color: "var(--muted)" }}>
                Plan prices, labels, and tier limits are structured to be
                managed dynamically from the Admin Panel under role-based access
                control (RBAC) in our upcoming admin milestone.
              </p>
            </div>
          </div>
          <Link href="/contact" className="ds-btn shrink-0">
            Need Custom Agency Volume?
          </Link>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
