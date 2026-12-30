// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Set SITE_URL to your real address when you deploy (it is used for canonical links,
// social previews and the sitemap). BASE_PATH is only needed for a sub-path such as
// GitHub Pages project sites: BASE_PATH=/portfolio
export default defineConfig({
  site: process.env.SITE_URL || "https://example.com",
  base: process.env.BASE_PATH || "/",
  integrations: [sitemap()],
});
