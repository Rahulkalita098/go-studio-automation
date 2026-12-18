export default function sitemap() {
  const base = "https://www.growonlinestudio.in";
  const routes = ["", "/about", "/how-to-setup", "/pricing", "/contact"];

  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
