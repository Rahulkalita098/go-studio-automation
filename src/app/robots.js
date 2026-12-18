export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/how-to-setup", "/pricing", "/contact"],
        disallow: ["/dashboard", "/workspaces", "/w/", "/auth/", "/oauth/"],
      },
    ],
    sitemap: "https://www.growonlinestudio.in/sitemap.xml",
  };
}
