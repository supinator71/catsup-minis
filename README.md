# 3Beagle Inventory

An inventory tracker for **3Beagle LLC** — sports cards and collectibles. Log what you
bought, what you paid, what you're asking, and what you actually made when it sold.

Everything lives in your browser. There is no server, no account, and no database, so
nothing you type is uploaded anywhere.

## What it does

- **Track items** — player, year, brand, set, card number, parallel, sport, grader and
  grade, serial numbering, quantity, and notes
- **Three states** — in collection, listed for sale, sold
- **Real profit math** — sale price minus fees and shipping minus what you paid
- **Dashboard** — cards on hand, money invested, estimated value, units sold, realized
  profit and return rate
- **Photos** — one per item, automatically shrunk so the browser doesn't run out of room
- **Search, filter and sort** — by player/set/notes text, status, sport, cost, value or profit
- **Spreadsheet in and out** — export a CSV for Excel or Google Sheets, and import one back
- **Full backup** — a JSON file including photos, for moving between browsers or devices
- **Light and dark** — follows your system, with a manual toggle

## Running it

```bash
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run build` | Static site in `dist/` — deploy to any host |
| `npm run build:standalone` | One self-contained `dist-standalone/index.html` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |
| `npm run typecheck` | TypeScript check with no output |

### The standalone build

`npm run build:standalone` inlines the JavaScript, CSS and icon into a single HTML file.
Copy it to a laptop, phone, or thumb drive and open it directly — no server, no install.
Each copy keeps its own separate data, since the storage belongs to the browser.

## Putting it online

See [DEPLOY.md](DEPLOY.md). Short version: it's one static file, so any host works, and it
can live on a subdomain or subfolder of a domain you already own.

## Importing a spreadsheet

`sample-inventory.csv` in this repo shows the expected shape. Column names are matched
loosely and are case-insensitive, so `Sold For`, `sold_price` and `Sale Price` all land in
the same field. Anything unrecognized is skipped and reported after the import.

Recognized columns: Player, Year, Brand, Set, Card Number, Variant, Sport, Category,
Grader, Grade, Serial, Quantity, Status, Cost, Purchase Date, Purchased From, Asking
Price, Sold Price, Fees, Sold Date, Sold Via, Notes.

Notes on importing:

- Importing **adds** rows; it never overwrites what's already there. Re-importing the same
  file twice gives you two copies.
- Dates work as `2024-03-01`, `3/1/2024` or `3/1/24`.
- A row with a sale price but no status is treated as sold.
- Money columns tolerate `$` and commas.
- CSV import does not carry photos — use a full backup for those.

## How the money works

All figures are totals for the whole line, not per unit.

- **Cost** — everything you paid to acquire it
- **Fees** — selling fees plus shipping and supplies, subtracted from the sale
- **Net proceeds** — sold price minus fees
- **Profit** — net proceeds minus cost
- **Estimated value** — your asking price if you set one, otherwise cost basis

Only sold items count toward realized profit. Nothing here estimates market value for you.

## Where your data lives

In this browser's `localStorage`, under the key `3beagle.inventory.v1`. That means:

- Clearing browsing data or site data **erases the collection**
- A different browser, device, or private window starts empty
- Browsers cap storage at a few megabytes, which is why photos are downscaled

**Download a full backup regularly** — Data → Download full backup. If storage does fill
up, the app says so instead of silently losing a change.

## Layout

```
src/
  types.ts              item shape, dropdown options, title/profit helpers
  lib/
    csv.ts              CSV writing, parsing, and loose column matching
    format.ts           money and date formatting
    image.ts            photo downscaling, file reading
    stats.ts            dashboard totals and sorting
    storage.ts          localStorage, backup download, record normalization
  components/
    StatBar.tsx         dashboard tiles
    Toolbar.tsx         search, filters, sort
    ItemCard.tsx        one item in the grid
    ItemForm.tsx        add/edit dialog
    ConfirmDialog.tsx   destructive-action confirmation
  App.tsx               state, filtering, import/export, theme
```

## Social content skills

`.claude/skills/` holds Blotato's writing and posting skills for Claude Code (brand brief, post writer and grader,
hooks, repurposing, scheduling through Blotato). They load in any Claude Code session opened in this repo. See
[.claude/skills/README.md](.claude/skills/README.md).

## Ideas for later

- Multiple photos per item, front and back
- Population reports or comps pulled from a price guide
- Shared storage so two people can work the same inventory
- Printable pull sheets for card shows
