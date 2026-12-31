// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Set SITE_URL to your real address when you deploy (it is used for canonical links,
// social previews and the sitemap). BASE_PATH is only needed for a sub-path such as
// GitHub Pages project sites: BASE_PATH=/portfolio
// On Vercel the address is filled in automatically (your vercel.app address, or your own domain
// once you add one in the Vercel project settings).
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: process.env.SITE_URL || (vercel ? `https://${vercel}` : "https://example.com"),
  base: process.env.BASE_PATH || "/",
  integrations: [sitemap({ filter: (page) => !page.includes("/resume") })],
});
