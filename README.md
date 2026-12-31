# Portfolio

A personal portfolio for a software engineer working on applied AI, AI agents and model evaluation.
It is a static site built with [Astro](https://astro.build): plain HTML and CSS, a few small
scripts, self-hosted fonts, and no tracking.

What is on the page:

- Colours from a dark code-editor theme (navy, cyan, lime), with editor details on wide screens:
  a file tab above each section, line numbers down the left edge with the current line
  highlighted, and a status bar showing the current section's file and line.
- A fixed left rail with numbered sections (on phones: a top bar and a bottom tab bar).
- A dotted particle figure that re-forms for each section (globe, monogram, network, workflow graph,
  timeline, gradient descent, benchmark chart, envelope) and moves away from the mouse. Pointing at a skill re-routes
  the lit path in the network; pointing at a project lights its step in the workflow graph. It
  pauses when hidden and stands still for visitors who turn on reduced motion.
- The name rises in letter by letter, headings slide up as they appear, a band of topics scrolls
  under the hero, and a thin line in the rail shows how far down the page you are.
- A dark theme by default and a light theme behind the sun/moon button (remembered per browser).
- A search palette: press `Ctrl+K` (`Cmd+K` on a Mac) or `/`, type, press Enter.

## Run it locally

Requires Node.js 20 or newer (built and tested with Node 24).

```bash
npm install
npm run dev
```

Open http://localhost:4321. The page reloads as you edit.

## Edit your content

All text lives in **`src/data/site.ts`**. Anything written in `[square brackets]` is a placeholder:
it shows on the page in amber with a dashed outline. Replace it with your own details and drop the
brackets.

```bash
npm run placeholders   # lists every placeholder still left, with its line number
```

- **Projects**: add, remove or reorder entries in `projects`. `github` and `demo` are optional; an
  empty string hides the link.
- **Résumé**: the CV at `/resume/` is built from the same data. After changing content, run
  `SITE_URL=https://ha12401.github.io npm run build`, keep `npm run preview` running, then
  `npm run resume` to reprint `public/resume.pdf`, and build again.
- **Social preview image**: after you change your name, role or focus line, run `npm run og` to
  redraw `public/og.png`.
- **Words that keep their capitals** in the big uppercase headings (such as `n8n`) are listed in
  `keepCase`.

## Check before you publish

```bash
npm run check     # type check
npm run build     # builds the site into dist/
npm run preview   # serves dist/ at http://localhost:4321
npm run audit     # in a second terminal: browser test at desktop, tablet and mobile sizes
```

`npm run audit` uses Microsoft Edge (`BROWSER_CHANNEL=chrome` for Chrome). It runs an axe-core
accessibility scan in both themes, checks for console errors, horizontal overflow, broken in-page
links, the bottom tab bar, the search palette, the theme switch, the particle figure and the scroll
animations, and saves screenshots in `.audit/`.

## Deploy

The build output is the `dist/` folder, so any static host works. Set the environment variable
`SITE_URL` to your final address (for example `https://yourname.dev`): it is used for canonical
links, social previews, `robots.txt` and the sitemap.

**Netlify, Vercel or Cloudflare Pages**: import the repository, then use build command
`npm run build`, output directory `dist`, and add `SITE_URL` in the project's environment settings.

**GitHub Pages**: push the project to a GitHub repository, then in Settings > Pages set Source to
**GitHub Actions**. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push
to `main`, and sets `SITE_URL` and `BASE_PATH` for you.

## Project layout

```
src/
  data/site.ts          all content and placeholders
  layouts/BaseLayout    <head>: SEO tags, Open Graph, JSON-LD, fonts, theme start-up
  components/           Rail (navigation + theme button), Hero, ParticleField, Ticker,
                        About, Skills, Projects, Experience, Learning, Research, Contact, Footer,
                        CommandPalette (Ctrl+K search), Section (shared section wrapper),
                        Text and ExtLink (placeholder-aware text and links),
                        Display (big headings), Icon (inline SVG icons),
                        Editor (line numbers + status bar), FileTab
  scripts/shapes.ts     the particle figures
  pages/index.astro     the one-page site
  pages/404.astro       not-found page
  pages/robots.txt.ts   robots.txt with the sitemap address
  styles/global.css     design tokens and shared styles
public/                 favicon, social image, files served as-is
scripts/                placeholders, og image and audit helpers
```

## A note on `npm audit`

`npm audit` reports advisories in `css-what` and `domutils`, two HTML-parsing libraries Astro uses
while building. They are not part of the published site. npm's only suggested fix is downgrading
Astro by two major versions, so they are left as they are; update Astro when a fixed release comes out.
