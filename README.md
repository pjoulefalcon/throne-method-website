# Throne Method Racing website

## Editing the site
Go to **app.pagescms.org**, sign in with GitHub, and pick this site.
You'll see: **Photos, Events, Riders, Partners & sponsors, Homepage text, Site settings**. Edit, press **Save**,
and the live site updates by itself within a minute or two.

## Where things live
- `content/` – all the words, dates and photo links (this is what the editor changes)
  - `home.json` – homepage headings, tagline, about paragraph, contact intro. Press Enter for a new line.
    Leave a field blank to keep the original wording from `index.html`.
  - `sponsors.json` – every sponsor, used by BOTH the home page logo strip and the Partners page.
    Each can have a short `tagline` shown under it on the Partners page.
  - `photos.json` – home page photos and Instagram section photos
  - `riders.json`, `events.json`, `settings.json`
- `images/` – photos and logos (fixed names, see below)
- `index.html`, `riders.html`, `partners.html`, `event.html` – the page layouts
- `css/style.css` – colours, fonts, spacing (the variables at the top, under "EDIT HERE")
- `js/data.js` – made automatically from `content/` by `build.js` (don't edit by hand)

## Changing photos in Pages CMS
- **Photos**: home page main photo, "Elevating Brisbane Talent" photo, and the Instagram section photos
  (add, remove or drag to reorder).
- **Riders** > a rider > Photo; **Partners & sponsors** > a sponsor > Logo; **Events** > an event > Event image.
Click the photo, upload a new one (or pick one already uploaded), then **Save**.

## Swapping a photo on GitHub
Upload a new file with **exactly the same name** (including `.jpg` / `.png`) into the same folder:
**Add file > Upload files**, and it replaces the old one.

| Photo | File |
|---|---|
| Home page main photo | `images/hero.jpg` |
| "Elevating Brisbane Talent" photo | `images/talent.jpg` |
| Instagram section photos (unless changed in Pages CMS > Photos) | `images/instagram/1.jpg`, `2.jpg` |
| Riders | `images/riders/<first-last>.jpg` (Vince Bell is `vince-bell.png`) |
| Sponsor logos | `images/sponsors/<name>.jpg` |

## Adding a sponsor on GitHub
1. Upload the logo to `images/sponsors/` (e.g. `images/sponsors/acme.png`).
2. Open `content/sponsors.json`, press the pencil, copy one `{ ... }` block, paste it after another block
   (put a comma between blocks), and change the details:
   - `tier`: `"title"` or `"supporting"`
   - `label`: the badge on a title sponsor (e.g. `"Co-Title Partner"`); not used for supporting sponsors
   - `logo`: `"images/sponsors/acme.png"`
   - `tagline`: a short line under the logo on the Partners page, or `""` for none
   - `url`: their website, or `""` for none
   - `show_on_home`: `true` to also show in the home page logo strip, `false` for the Partners page only
   - `paragraph_1`, `paragraph_2`: only used for title sponsors
3. **Commit changes**. Or do it in Pages CMS under "Partners & sponsors", which can't break the file.

## Live Instagram feed
The home page grid shows your latest Instagram posts, fetched by `functions/api/instagram.js` on Cloudflare
(at most once an hour). Change how many in Pages CMS > Site settings > "Number of Instagram posts".
If the feed isn't set up or fails, the backup photos above show instead.

One-time setup (@thronemethodracing must be a **Business or Creator** account; switch in the Instagram app
under Settings > Account type and tools):
1. **Meta app**: go to developers.facebook.com/apps > **Create App** > use case **Other** > type **Business**
   > name it (e.g. "Throne Method website") > create. On the dashboard, find **Instagram** and click **Set up**.
2. **Token**: left menu **Instagram > API setup with Instagram login** > **Add account** / **Generate token**
   next to @thronemethodracing > log in to Instagram > copy the long token.
   (If asked, accept the tester invite in Instagram: Settings > Website permissions / Apps and websites.)
3. **Cloudflare, save the token**: dash.cloudflare.com > **Workers & Pages** > this project > **Settings** >
   **Variables and Secrets** > **Add** > Type **Secret**, name `IG_TOKEN`, value = the token > Save.
4. **Cloudflare, let it renew itself**: **Storage & Databases > KV** > **Create** a namespace called
   `instagram`. Then back in the project > **Settings > Bindings** > **Add > KV namespace**,
   variable name `IG_KV`, namespace `instagram` > Save.
5. **Redeploy**: project > **Deployments** > newest one > **⋯ > Retry deployment**.
   Check `https://<your site>/api/instagram`: it should list posts.

Tokens last 60 days; with step 4 done the site renews it every week. If the feed ever stops,
generate a new token (step 2) and replace `IG_TOKEN` (step 3), then redeploy.

## Hosting (Cloudflare Pages)
- Build command: `node build.js`
- Output directory: `/` (the root folder)

## Previewing on your computer
Double-click `index.html`. If you change anything in `content/` by hand, run `node build.js` first.
