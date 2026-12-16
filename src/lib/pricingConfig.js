export const DEFAULT_PRICING_PLANS = [
  {
    id: "FREE",
    name: "Starter",
    priceLabel: "₹0",
    cadence: "/month",
    badge: "Free Trial",
    description:
      "Test autonomous drafting, brand memory, and single-channel publishing on GO Studio.",
    featured: false,
    limits: {
      images: "20 AI Images / mo",
      carousels: "5 Carousels / mo",
      videos: "3 AI Reels / mo",
    },
    features: [
      "1 Workspace & Brand Kit",
      "RAG Brand Memory base",
      "Manual approval & scheduling",
      "Core social channel connectors",
    ],
    ctaLabel: "Start Free",
    ctaHref: "/register?plan=FREE",
  },
  {
    id: "PRO",
    name: "Growth",
    priceLabel: "₹1,499",
    cadence: "/month",
    badge: "Most Popular",
    description:
      "Built for founders & brands replacing manual content calendars with one AI.",
    featured: true,
    limits: {
      images: "150 AI Images / mo",
      carousels: "40 Carousels / mo",
      videos: "25 AI Reels / mo",
    },
    features: [
      "Weekly Autopilot scheduler",
      "Full RAG memory + feedback rules",
      "Open-source Image & Video Studio",
      "Multi-channel auto-publishing",
    ],
    ctaLabel: "Choose Growth",
    ctaHref: "/register?plan=PRO",
  },
  {
    id: "AGENCY",
    name: "Agency",
    priceLabel: "₹4,999",
    cadence: "/month",
    badge: "Scale & RBAC",
    description:
      "High-volume automation across multiple client brands with team roles.",
    featured: false,
    limits: {
      images: "1,000 AI Images / mo",
      carousels: "250 Carousels / mo",
      videos: "150 AI Reels / mo",
    },
    features: [
      "Multi-workspace team access & RBAC",
      "Priority video & batch rendering",
      "Custom brand kits & asset library",
      "Dedicated onboarding & support",
    ],
    ctaLabel: "Go Agency",
    ctaHref: "/register?plan=AGENCY",
  },
];
