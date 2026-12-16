import Link from "next/link";
import {
  Building2,
  BrainCircuit,
  SlidersHorizontal,
  Sparkles,
  Send,
  ArrowRight,
} from "lucide-react";

export const SETUP_STEPS = [
  {
    step: "01",
    title: "Create Workspace & Brand Kit",
    summary: "Set your brand name, handle, colors, typography, and logo once.",
    detail:
      "Define your workspace identity so every generated post, carousel, and video frame automatically matches your visual language.",
    icon: Building2,
  },
  {
    step: "02",
    title: "Feed Brand Memory (RAG)",
    summary: "Upload menus, offers, product specs, and tone rules.",
    detail:
      "Your AI retrieves accurate pricing, product details, and do's/don'ts every time it writes copy—no repetitive prompting.",
    icon: BrainCircuit,
  },
  {
    step: "03",
    title: "Connect Channels & Autopilot",
    summary: "Link Facebook, Instagram, WhatsApp, LinkedIn, X, and YouTube.",
    detail:
      "Turn on weekly automated drafting or trigger batches on demand, then pick which channels receive each campaign.",
    icon: SlidersHorizontal,
  },
  {
    step: "04",
    title: "Refine in Studio & Approve",
    summary: "Tweak layers or timelines only when you want extra polish.",
    detail:
      "Approve AI drafts in one click, or open an asset in the image/video studio before locking in your schedule.",
    icon: Sparkles,
  },
  {
    step: "05",
    title: "Auto-Publish on Schedule",
    summary: "Let the scheduler push approved posts live automatically.",
    detail:
      "Queue posts for immediate release or scheduled slots and track publishing status across your workspace.",
    icon: Send,
  },
];

export default function SetupStepsSection({
  id = "how-to-setup",
  showFullDetails = false,
  ctaHref = "/how-to-setup",
  ctaLabel = "Explore Full Setup Guide",
}) {
  return (
    <section id={id} className="py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="space-y-2 max-w-2xl">
          <span className="pill" style={{ color: "var(--accent-text)" }}>
            How It Works
          </span>
          <h2 className="text-3xl sm:text-4xl">
            From blank workspace to full-week automation in 5 steps
          </h2>
          <p className="text-sm sm:text-base" style={{ color: "var(--muted)" }}>
            Set up your brand rules once and let a single AI workflow handle
            planning, creatives, and publishing.
          </p>
        </div>

        <Link
          href={ctaHref}
          className="ds-btn ds-btn-primary self-start md:self-auto"
        >
          {ctaLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {SETUP_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="ds-panel p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="ds-well p-2.5">
                    <Icon
                      className="h-5 w-5"
                      style={{ color: "var(--accent-text)" }}
                    />
                  </div>
                  <span
                    className="text-xs font-mono font-semibold"
                    style={{ color: "var(--muted)" }}
                  >
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-xl">{item.title}</h3>
                <p className="text-sm font-medium">{item.summary}</p>
                {showFullDetails && (
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--muted)" }}
                  >
                    {item.detail}
                  </p>
                )}
              </div>
            </div>
          );
        })}

        {/* Quick-launch card in the 6th grid slot */}
        <div
          className="ds-panel p-6 flex flex-col justify-between gap-4"
          style={{
            background: "color-mix(in srgb, var(--accent) 8%, var(--surface))",
          }}
        >
          <div className="space-y-2">
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--accent-text)" }}
            >
              Ready to Configure?
            </p>
            <h3 className="text-xl">Jump straight into your workspace setup</h3>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Follow the step-by-step walkthrough or head straight to your
              workspace to connect accounts and run Autopilot.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href="/how-to-setup" className="ds-btn text-xs">
              Step-by-Step Guide
            </Link>
            <Link href="/workspaces" className="ds-btn ds-btn-primary text-xs">
              Go to Setup Page
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
