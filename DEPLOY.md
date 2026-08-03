# Putting this online

The app is one self-contained HTML file. There is no server to run and no database to
set up, so hosting it is a file upload — any host that serves static files will do.

## Build the file

```bash
npm install          # first time only
npm run build:standalone
```

That writes **`dist-standalone/index.html`** — about 230 KB, with the JavaScript, styles
and icon all inlined. That single file is the whole app.

> **Keep the name `index.html`.** Hosts serve a file with that name automatically when
> someone visits the root of your site. Rename it to `3beagle.html` and the app lives at
> `yoursite.com/3beagle.html` instead of `yoursite.com`.

## Option 1 — Netlify Drop (easiest)

Best if you want a working URL in about two minutes with no account setup.

1. Go to <https://app.netlify.com/drop>
2. Drag the whole **`dist-standalone` folder** onto the page (drag the folder, not the
   file — that way the file keeps the name `index.html`)
3. You get a live URL right away, something like `random-name-12345.netlify.app`
4. Create a free account when prompted, so the site is yours and doesn't expire
5. Site settings → Change site name, to get `3beagle-inventory.netlify.app`

**Your own domain:** Domain management → Add a domain. Netlify tells you which DNS
records to add at your registrar. HTTPS is issued automatically and included free.

**To update later:** rebuild, then drag the folder onto the same site's Deploys tab.

## Option 2 — Cloudflare Pages (best if you want it private)

Same drag-and-drop idea, and the free tier includes access control — so you can require
a login before the app will open. Worth it if you'd rather the tool not be reachable by
anyone with the link.

1. Cloudflare dashboard → Workers & Pages → Create → Pages → **Upload assets**
2. Upload the `dist-standalone` folder
3. Deploy — you get a `your-project.pages.dev` URL

**To lock it down:** Zero Trust → Access → Applications → add your Pages URL, then set a
policy allowing only your email address. You'll get a one-time code by email to get in.

**Your own domain:** Custom domains → Set up a domain. Easiest if the domain's DNS is
already at Cloudflare.

## Option 3 — the host your website is already on

If you have an existing site, you probably don't need a new host at all.

| Host | Can you upload a file? |
| --- | --- |
| cPanel / GoDaddy / Bluehost / SiteGround | Yes — File Manager or FTP, drop it in a folder like `public_html/inventory/` |
| WordPress (self-hosted) | Yes — via FTP or File Manager, not through the WP admin screen |
| Squarespace | No — it doesn't allow arbitrary file uploads. Use a subdomain pointed at Netlify or Cloudflare |
| Wix | No — same limitation |
| Shopify | Not for a standalone HTML page. Use a subdomain |

Where the host doesn't allow file uploads, the workaround is the same: host the app on
Netlify or Cloudflare, then point a **subdomain** — `inventory.yoursite.com` — at it. Your
main site is untouched. A subdomain costs nothing; it's included with the domain you
already own.

## What "public" does and doesn't mean

Your inventory data is stored in your browser, not on the host. So:

- **A stranger who finds the URL sees an empty app**, not your cards. There's nothing on
  the server to leak.
- **The app doesn't sync between devices.** Opening it on your phone and your laptop gives
  you two separate collections that drift apart. Hosting doesn't change this — that needs
  a real database.
- **Clearing your browser data erases your collection.** Use Data → Download full backup
  regularly, and keep the file somewhere safe.

## Updating later

Any change means: rebuild, upload the new file, hard-refresh the page (Ctrl+Shift+R, or
Cmd+Shift+R on a Mac) so the browser fetches the new version rather than its cached copy.

Your saved items are **not** affected by an update. They live in browser storage, which is
separate from the app file.
