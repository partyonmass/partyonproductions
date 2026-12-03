# Party On Productions website

A plain HTML/CSS/JS site. No WordPress, no build step. Hosted free on GitHub Pages.

- `index.html`: home page (hero, photos + promo video, Meet Julie, events, how it works, services, reviews, videos)
- `quote.html`: Request a Quote form
- `css/style.css`: all styling (colors and fonts are at the top)
- `js/main.js`: parallax, menu, video clips
- `js/quote.js`: quote form sending
- `apps-script/Code.gs`: the Google Sheet + email receiver for the form
- `assets/`: photos, logo, and the watercolor flower cutouts
- `CNAME`: tells GitHub the site lives at www.partyonmass.com

## 1. Put it on GitHub

1. Sign in at github.com and create a new **public** repository (for example `partyonmass`).
2. On the new repo page choose **uploading an existing file**, drag in everything in this folder, and commit.
3. Repo **Settings > Pages**: under "Build and deployment" pick **Deploy from a branch**, branch `main`, folder `/ (root)`, Save.
4. After a minute the site is live at `https://YOUR-USERNAME.github.io/partyonmass/`.

## 2. Connect the GoDaddy domain

In GoDaddy: **My Products > partyonmass.com > DNS**.

1. Delete the existing `A` records for `@` and the existing `CNAME` for `www` (these currently point at Wix), and turn off any domain forwarding.
2. Add four `A` records, each with Name `@`:
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
3. Add a `CNAME` record: Name `www`, Value `YOUR-USERNAME.github.io`
4. Back in GitHub **Settings > Pages**, Custom domain should show `www.partyonmass.com` (it reads the `CNAME` file). When the DNS check passes, tick **Enforce HTTPS**.

DNS changes can take from a few minutes up to a day. The old Wix site stops showing once they take effect, so do this when you are happy with the new one.

## 3. Quote form: email + Google Sheet

Until this is set up, the form opens the visitor's email app with the request pre-written to partyonmass@gmail.com (subject: `New Request: name | kind of event | date`).

To have submissions emailed and logged automatically:

1. Signed in as partyonmass@gmail.com, create a new Google Sheet (name it e.g. "Quote Requests").
2. In the sheet: **Extensions > Apps Script**. Delete what is there and paste in the contents of `apps-script/Code.gs`. Save.
3. **Deploy > New deployment**, type **Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy and approve the permissions.
4. Copy the Web app URL (ends in `/exec`).
5. Open `js/quote.js` and paste the URL between the quotes on the `FORM_ENDPOINT` line. Upload the changed file to GitHub.

Each submission then adds a row to the sheet and sends an email with the subject `New Request: [name] | [kind of event] | [date]`. Replying to that email replies to the person who filled in the form.

## Changing things later

- **Text**: edit `index.html` directly on GitHub (pencil icon) and commit.
- **Photos**: add the image to `assets/img/` and change the `src="..."` in `index.html`. Keep images under about 500 KB.
- **Videos**: the four clips play straight from Google Drive, so those files must stay shared as "Anyone with the link". To swap one, change the file ID in its `data-video="https://drive.google.com/file/d/FILE_ID/preview"` and replace its thumbnail in `assets/video/`.
- **Colors / fonts**: the variables at the top of `css/style.css`.
