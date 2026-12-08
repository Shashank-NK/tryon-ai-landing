# TryOn AI — Landing page preview

Design preview of the TryOn AI landing page: an AI virtual fashion try-on platform.

This is a single static page (`index.html`) with no build step. It is the design
preview for client review; the full React app (accounts, try-on workspace,
dashboards) is built in later milestones.

## What's on the page

- Navigation, hero with a draggable before/after "mirror" comparison
- How it works, results showcase, features
- Individual and business use cases, example gallery, FAQ, closing call to action, footer

The people and garments are illustrations standing in for real try-on results.
They will be replaced with generated images once the FASHN integration is tested.
The footer contact details are sample text.

## Run it locally

Double-click `index.html`, or open it in any browser.

## Publish with GitHub Pages

1. Create a new **empty** repository on GitHub (for example `tryon-ai-landing`).
   Don't add a README or licence there.
2. In this folder, run:

   ```
   git remote add origin https://github.com/<your-username>/tryon-ai-landing.git
   git push -u origin main
   ```

3. On GitHub, open the repository → **Settings** → **Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*,
   branch **main**, folder **/ (root)**, then **Save**.
5. After a minute or two the live link appears at the top of that page:
   `https://<your-username>.github.io/tryon-ai-landing/`

Every later `git push` updates the live site automatically.

## Alternative: Cloudflare Pages

Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** →
**Connect to Git**, pick this repository, leave the build command empty and set
the output directory to `/`. You get a `*.pages.dev` link, and this is where the
production frontend will be hosted later.
