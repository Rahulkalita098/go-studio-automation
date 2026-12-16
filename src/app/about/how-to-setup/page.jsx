import Link from "next/link";
import {
  Building2,
  BrainCircuit,
  Share2,
  Clapperboard,
  CalendarClock,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import MarketingNavbar from "@/components/marketing/MarketingNavbar";
import MarketingFooter from "@/components/marketing/MarketingFooter";

const DETAILED_PARTS = [
  {
    number: "Part 1",
    title: "Workspace & Brand Kit Setup",
    icon: Building2,
    description:
      "Create a workspace for your business or client brand and lock in your visual identity once.",
    checklist: [
      "Create or select your workspace from the Workspaces page",
      "Configure brand name, social handle, primary & accent colors, font, and logo",
      "Set monthly plan tier and check image, carousel, and video quotas",
    ],
    actionLabel: "Open Workspaces",
    actionHref: "/workspaces",
  },
  {
    number: "Part 2",
    title: "Brand Memory (RAG) & Tone Rules",
    icon: BrainCircuit,
    description:
      "Give the AI your real business context so every draft sounds authentic and accurate.",
    checklist: [
      "Add product catalogs, pricing, offers, and FAQs to brand knowledge",
      "Save permanent do's, don'ts, and style feedback from your chat command center",
      "Test retrieval so generated copy stays aligned with your brand voice",
    ],
    actionLabel: "Go to AI Studio",
    actionHref: "/dashboard",
  },
  {
    number: "Part 3",
    title: "Social Channel Connections",
    icon: Share2,
    description:
      "Connect the social accounts where your campaigns will be published.",
    checklist: [
      "Connect Facebook, Instagram, WhatsApp, LinkedIn, X, and YouTube",
      "Verify account status and channel metadata per workspace",
      "Choose default target platforms for weekly autopilot batches",
    ],
    actionLabel: "Manage Channels",
    actionHref: "/workspaces",
  },
  {
    number: "Part 4",
    title: "Autopilot Drafting & Open-Source Studio",
    icon: Clapperboard,
    description:
      "Let AI draft weekly posts and media automatically, then polish visuals or video when desired.",
    checklist: [
      "Run weekly or on-demand autopilot to generate drafts into the approval queue",
      "Hydrate posts into the image editor or trim/edit video reels before publishing",
      "Upload custom logos, photos, audio, and video clips into workspace assets",
    ],
    actionLabel: "Open Creative Studio",
    actionHref: "/workspaces",
  },
  {
    number: "Part 5",
    title: "Approval Queue & Auto-Publishing",
    icon: CalendarClock,
    description:
      "Approve finished posts in one click and let scheduled jobs push them live automatically.",
    checklist: [
      "Review captions, images, and videos in your approval queue",
      "Schedule posts for specific times or publish immediately to selected channels",
      "Monitor publishing status and calendar schedules in one place",
    ],
    actionLabel: "Go to Publishing",
    actionHref: "/workspaces",
  },
];

export default function HowToSetupPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 pt-10 space-y-12">
        <section className="ds-panel p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="pill" style={{ color: "var(--accent-text)" }}>
              Complete Setup Walkthrough
            </span>
            <h1 className="text-4xl sm:text-5xl">
              How to set up your automated social engine
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: "var(--muted)" }}
            >
              Follow each part below to configure your brand memory, connected
              accounts, autopilot schedule, studio editing, and publishing
              pipeline.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/workspaces" className="ds-btn ds-btn-primary">
              Launch Setup Page <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/pricing" className="ds-btn">
              Compare Plans
            </Link>
          </div>
        </section>

        <section className="space-y-6">
          {DETAILED_PARTS.map((part) => {
            const Icon = part.icon;
            return (
              <div key={part.number} className="ds-panel p-6 sm:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="ds-well p-2.5">
                        <Icon
                          className="h-5 w-5"
                          style={{ color: "var(--accent-text)" }}
                        />
                      </div>
                      <span
                        className="text-xs font-mono font-semibold uppercase"
                        style={{ color: "var(--accent-text)" }}
                      >
                        {part.number}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl">{part.title}</h2>
                    <p
                      className="text-sm sm:text-base"
                      style={{ color: "var(--muted)" }}
                    >
                      {part.description}
                    </p>
                  </div>

                  <div className="lg:col-span-5 ds-well p-5 space-y-4">
                    <ul className="space-y-2.5 text-sm">
                      {part.checklist.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="h-4 w-4 mt-0.5 shrink-0"
                            style={{ color: "var(--c-ok)" }}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2">
                      <Link
                        href={part.actionHref}
                        className="ds-btn ds-btn-primary w-full text-xs"
                      >
                        {part.actionLabel}{" "}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
