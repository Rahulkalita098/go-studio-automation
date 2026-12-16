import Link from "next/link";
import { Sparkles, Bot, Zap, Users, ArrowRight } from "lucide-react";
import MarketingNavbar from "@/components/marketing/MarketingNavbar";
import MarketingFooter from "@/components/marketing/MarketingFooter";
import SetupStepsSection from "@/components/marketing/SetupStepsSection";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 pt-10">
        <section className="ds-panel p-7 sm:p-12 space-y-6">
          <div className="inline-flex items-center gap-2 ds-well px-3.5 py-1.5 rounded-full text-xs font-medium">
            <Sparkles
              className="h-3.5 w-3.5"
              style={{ color: "var(--accent-text)" }}
            />
            <span>About Autopilot.ai</span>
          </div>

          <h1 className="text-4xl sm:text-5xl max-w-4xl leading-tight">
            Social media automated: forget managing a social media team—one AI
            for everything.
          </h1>

          <p
            className="text-base sm:text-lg max-w-3xl leading-relaxed"
            style={{ color: "var(--muted)" }}
          >
            Running consistent social media across multiple channels shouldn’t
            require coordinating writers, designers, editors, and schedulers
            every week. Autopilot.ai gives one autonomous AI engine your brand
            memory, visual templates, video pipeline, and publishing schedule so
            you stay in command without micromanaging busywork.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="ds-well p-5 space-y-2">
              <Users
                className="h-5 w-5"
                style={{ color: "var(--accent-text)" }}
              />
              <h3 className="text-lg">No Fragmented Team Overhead</h3>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Replace scattered handoffs with one unified workspace that
                drafts, designs, and schedules around your brand rules.
              </p>
            </div>

            <div className="ds-well p-5 space-y-2">
              <Bot
                className="h-5 w-5"
                style={{ color: "var(--accent-text)" }}
              />
              <h3 className="text-lg">One AI Across Every Stage</h3>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                From RAG-grounded captions and graphics to video reels and
                multi-platform queues, everything lives in one loop.
              </p>
            </div>

            <div className="ds-well p-5 space-y-2">
              <Zap
                className="h-5 w-5"
                style={{ color: "var(--accent-text)" }}
              />
              <h3 className="text-lg">Human Control When It Matters</h3>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Review drafts in the approval queue, fine-tune visuals in the
                studio, and let automation handle the rest.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link href="/how-to-setup" className="ds-btn ds-btn-primary">
              Open Setup Guide <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/workspaces" className="ds-btn">
              Go to Workspace Setup
            </Link>
          </div>
        </section>

        <SetupStepsSection
          id="setup-overview"
          showFullDetails
          ctaHref="/how-to-setup"
          ctaLabel="View Detailed Setup"
        />
      </main>

      <MarketingFooter />
    </div>
  );
}
