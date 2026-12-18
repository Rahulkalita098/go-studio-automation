import "./globals.css";
import { Source_Serif_4, Inter } from "next/font/google";
import Providers from "./providers";

const SITE_URL = "https://www.growonlinestudio.in";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GrowOnlineStudio (GO Studio) – Autonomous AI Social Media Automation",
    template: "%s | GrowOnlineStudio",
  },
  description:
    "One AI for everything. Forget managing a social media team—use GrowOnlineStudio (GO Studio) for RAG brand memory, on-brand visuals, Reels, weekly campaign planning, and automated multi-channel publishing.",
  applicationName: "GrowOnlineStudio",
  keywords: [
    "GrowOnlineStudio",
    "GO Studio",
    "AI social media automation",
    "social media scheduler",
    "AI content calendar",
    "RAG brand memory",
    "AI Reels generator",
    "automated blog publishing",
  ],
  authors: [{ name: "GrowOnlineStudio", url: SITE_URL }],
  creator: "GrowOnlineStudio",
  publisher: "GrowOnlineStudio",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "GrowOnlineStudio (GO Studio)",
    title: "GrowOnlineStudio (GO Studio) – Autonomous AI Social Media Automation",
    description:
      "Plan weekly campaigns, generate on-brand visuals and Reels, remember your business rules with RAG, and publish across social channels automatically.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "GrowOnlineStudio (GO Studio) – Autonomous AI Social Media Automation",
    description:
      "One AI for everything. Brand memory, visuals, Reels, scheduling, and automated publishing in one workspace.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "GrowOnlineStudio (GO Studio)",
  alternateName: "GO Studio",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description:
    "Autonomous AI social media automation platform with RAG brand memory, AI visuals and Reels, calendar review, and multi-channel publishing.",
  publisher: {
    "@type": "Organization",
    name: "GrowOnlineStudio",
    url: SITE_URL,
    email: "info@growonlinestudio.in",
  },
};

// Open-source stand-ins: serif headings (Source Serif 4) and a clean sans body (Inter).
const display = Source_Serif_4({ subsets: ["latin"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

// Runs before first paint so the saved theme never flashes. Static, trusted string (no user input).
// Unknown stored values (including old palette names) fall back to defaults.
const themeInit = `(function(){var d=document.documentElement;try{var s=JSON.parse(localStorage.getItem("smp_theme"))||{};var P=["claude","ocean","sage","plum"];var p=P.indexOf(s.palette)>-1?s.palette:"claude";var m=["light","dark","system"].indexOf(s.mode)>-1?s.mode:"system";if(m==="system")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.palette=p;d.dataset.mode=m;}catch(e){d.dataset.palette="claude";d.dataset.mode="light";}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="smp"
      data-palette="claude"
      data-mode="light"
      className={`${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
