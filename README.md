# A Little Time Capsule — Happy New Year 2027

A static, responsive New Year digital gift for Vanya, created by Ayush + ChatGPT. This blue-hour edition includes a mysterious opening screen, clickable character stickers, and the original midnight IST countdown.
No build tools, frameworks, server, or public editing interface are required.

## Files
- `index.html` — page structure and original inline SVG mascots
- `styles.css` — responsive visual design, animations, reduced-motion support
- `script.js` — IST countdown, cinematic celebration, fireworks, audio, photo lightbox
- `content.js` — **the one place to edit names, messages, memories, photos, and music**
- `images/` — create this folder and add your own photographs here

## Edit it
1. Open `content.js` in any text editor.
2. Change the `recipient`, `creator`, `dedication`, `closingWish`, `secretNote`, and `footerMessage`.
3. Edit the `memories` array. Each item has `label`, `title`, `description`, `footer`, and `theme`.
4. Add photos to an `images` folder beside `index.html`, then set each photo's `src`, for example:
   `{ src: "images/memory-01.jpg", caption: "A lovely day", date: "December 2026" }`
   Add or remove photo objects freely; the gallery grid adapts automatically.
5. Optional music: leave `musicSrc: ""` to use the built-in gentle synthesized instrumental, or set it to a local file such as `"audio/soft-theme.mp3"`. Visitors must press the sound toggle before audio starts.
6. Save and refresh `index.html` locally to preview.

The memory placeholders are intentionally not fabricated. Replace every bracketed instruction before sharing. The secret note is visible only after its button is pressed, but it is still part of the public site source—do not put anything there that should be private.

## New blue-hour details
- A soft mystery screen appears first; click **Unseal your surprise** to open the time capsule.
- Shinchan, Shiro, and Himawari appear as small clickable illustrated stickers in the hero section. Tap each one for a tiny message.
- The palette has been shifted to powder blue, periwinkle, and soft cloud-white, keeping the scrapbook layout gentle rather than overly themed.

## Countdown and celebration
The countdown targets the exact instant `2027-01-01 00:00:00 IST` (UTC+05:30), represented as `2026-12-31T18:30:00Z`. It works regardless of the visitor's local timezone. At zero, the celebration opens automatically. The preview button opens the same animation without changing the countdown.

## Test locally
Double-click `index.html`, or run a local static server from this folder:
- Python: `python -m http.server 8000`
- Open `http://localhost:8000`

Google Fonts are loaded online; if unavailable, system fallbacks are used. The audio is generated locally in the browser with Web Audio unless you provide a music file.

## Deploy with GitHub Pages
1. Create a new GitHub repository, e.g. `vanya-new-year-2027`.
2. Upload `index.html`, `styles.css`, `script.js`, `content.js`, and your `images/` / `audio/` folders.
3. In the repository, open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish. It will show the actual public URL in the Pages settings. Share that URL with Vanya.

## Deploy with Netlify
1. Visit Netlify and sign in.
2. Choose **Add new site → Deploy manually**.
3. Drag the whole project folder (or its ZIP contents) into the deploy area.
4. Netlify will provide a public URL after deployment. You can customise the site name in Site settings.

## Privacy / access
This is a static website. Visitors can view it but cannot edit the source through the page. Anyone with repository access can edit the source; keep the GitHub repository private if you want to restrict source access (GitHub Pages availability for private repositories depends on plan/settings). The deployed website itself is public to anyone with its URL and may be discoverable depending on host settings.

## Important before publishing
- Replace all bracketed memory/photo placeholders.
- Add real photographs only if Vanya is comfortable with them being on a public website.
- Check the page on a phone and desktop.
- Deploy it yourself; no public URL has been created by this project download.
