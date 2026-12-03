# Throne Method Racing website

## Editing the site
Go to **app.pagescms.org**, sign in with GitHub, and pick this site.
You'll see: **Events, Riders, Partners & sponsors, Homepage text, Site settings**. Edit, press **Save**,
and the live site updates by itself within a minute or two.

## Where things live
- `content/` – all the words, dates and photo links (this is what the editor changes)
  - `home.json` – homepage headings, tagline, about paragraph, contact intro. Press Enter for a new line.
    Leave a field blank to keep the original wording from `index.html`.
  - `sponsors.json` – every sponsor, used by BOTH the home page logo strip and the Partners page
  - `riders.json`, `events.json`, `settings.json`
- `images/` – photos and logos (fixed names, see below)
- `index.html`, `riders.html`, `partners.html`, `event.html` – the page layouts
- `css/style.css` – colours, fonts, spacing (the variables at the top, under "EDIT HERE")
- `js/data.js` – made automatically from `content/` by `build.js` (don't edit by hand)

## Swapping a photo on GitHub
Upload a new file with **exactly the same name** (including `.jpg` / `.png`) into the same folder:
**Add file > Upload files**, and it replaces the old one.

| Photo | File |
|---|---|
| Home page main photo | `images/hero.jpg` |
| "Elevating Brisbane Talent" photo | `images/talent.jpg` |
| Instagram grid tiles (1–4; a missing tile is hidden) | `images/instagram/1.jpg` … `4.jpg` |
| Riders | `images/riders/<first-last>.jpg` (Vince Bell is `vince-bell.png`) |
| Sponsor logos | `images/sponsors/<name>.jpg` |

## Adding a sponsor on GitHub
1. Upload the logo to `images/sponsors/` (e.g. `images/sponsors/acme.png`).
2. Open `content/sponsors.json`, press the pencil, copy one `{ ... }` block, paste it after another block
   (put a comma between blocks), and change the details:
   - `tier`: `"title"` or `"supporting"`
   - `label`: the badge on a title sponsor (e.g. `"Co-Title Partner"`); not used for supporting sponsors
   - `logo`: `"images/sponsors/acme.png"`
   - `url`: their website, or `""` for none
   - `show_on_home`: `true` to also show in the home page logo strip, `false` for the Partners page only
   - `paragraph_1`, `paragraph_2`: only used for title sponsors
3. **Commit changes**. Or do it in Pages CMS under "Partners & sponsors", which can't break the file.

## Hosting (Cloudflare Pages)
- Build command: `node build.js`
- Output directory: `/` (the root folder)

## Previewing on your computer
Double-click `index.html`. If you change anything in `content/` by hand, run `node build.js` first.
