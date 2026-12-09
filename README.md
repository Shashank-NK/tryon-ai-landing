# TryOn AI — Frontend

React frontend for TryOn AI, an AI virtual fashion try-on platform.

**Stack:** React 19 · Vite · Tailwind CSS 4 · Motion (animations) · Lenis (smooth scroll) ·
Canvas 2D (Aurora ribbons background) · React Router

**Theme:** Ivory daylight. All colours live in `src/index.css` under `@theme`.

## Pages

| Route | Page |
|---|---|
| `#/` | Home: Aurora ribbons hero, before/after mirror, how it works, horizontal results, features, use cases, gallery, FAQ |
| `#/signup`, `#/login` | Account creation (individual or business) and log in, with validation |
| `#/forgot`, `#/reset` | Password reset flow |
| `#/dashboard` | Overview, recent looks, history, products (business accounts) |
| `#/account`, `#/account/data` | Profile details; privacy and data deletion (opened from the profile menu, bottom left) |
| `#/tryon` | Studio: one chat box. The + menu adds your photo (kept between messages) and up to 6 garments; the text carries the styling. With your photo it is a try-on; with no photo, or text like “on 3 models, street”, it shows each garment on 1–4 AI models (count and setting read from the text, default 3, studio) |
| `#/tryon?mode=models` | Same studio, opened with “Show it on 3 models” typed in |

### Two AI jobs (Milestone 4)

| Request | FASHN model | Inputs |
|---|---|---|
| With your photo | Try-On Max (`tryon-max`) | person photo, garment photo, optional `prompt` |
| Garment only, or “on N models” | Product to Model (`product-to-model`) | garment photo, optional `prompt` describing the model, pose and setting; one job per model |

Both return a job id to poll; both results are copied to Cloudinary because FASHN deletes outputs
after 3 days. History rows carry `kind: 'tryon' | 'models'`.

## Preview mode

There is no backend yet. Until the Express API is built (Milestone 3) and FASHN is connected
(Milestone 4):

- accounts, history and products are stored only in the visitor's browser (`localStorage`);
  passwords are never stored;
- the try-on runs through the real status flow (PENDING → PROCESSING → COMPLETED) but returns a
  sample illustration, clearly labelled on screen.

Every page shows a banner saying so. The code marks each place to swap for an API call
(`src/lib/auth.jsx`, `src/lib/store.js`, `generate()` in `src/pages/TryOn.jsx`).

## Run locally

```
npm install
npm run dev
```

Open http://localhost:5173.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it
to GitHub Pages. In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**
(once).

The old single-file landing page is kept in `legacy/index.html`.

## Folder structure

```
src/
  components/   Nav, AppShell, Mirror (before/after), AuroraBackground (2D canvas), ui (Magnetic, Reveal…)
  pages/        Home, Auth (login/signup/forgot/reset), Dashboard, TryOn
  lib/          auth (preview accounts), store (history, uploads), smooth (Lenis), figure (illustrations)
```
