# Student Fellowship QR Form

Scan a QR code → fill in a simple mobile-friendly form → each submission becomes a new row in a Google Sheet.

```
 [QR code] ──scan──▶ index.html (GitHub Pages) ──POST──▶ Apps Script web app ──▶ Google Sheet ("Responses" tab)
```

No server or paid hosting: the form is a static page on GitHub Pages and the Google Sheet stores the data.

## Files

| File | What it is |
|---|---|
| `index.html` | The form people see after scanning |
| `lyrics.html` | Carol lyrics (images of `lyrics/Carols.pdf`), linked from the thank-you screen |
| `about.html` | About the fellowship, linked from the end of the lyrics |
| `lyrics/` | The carols PDF and its page images |
| `decor.js` | Snow, stars, lights and gift-box decorations |
| `style.css` | Styling for the form and QR pages |
| `config.js` | Holds your Apps Script web app URL |
| `qr.html` | Generates a printable / downloadable QR code for the form |
| `apps-script/Code.gs` | Script that writes submissions into the Google Sheet |

## Setup (about 10 minutes)

### 1. Create the Google Sheet and script
1. Create a new Google Sheet (e.g. "Student Fellowship Responses").
2. In the sheet: **Extensions → Apps Script**.
3. Delete whatever is in `Code.gs` and paste in the contents of [`apps-script/Code.gs`](apps-script/Code.gs). Save.

### 2. Deploy the script as a web app
1. Click **Deploy → New deployment**, choose type **Web app**.
2. **Execute as:** Me. **Who has access:** Anyone.
3. Click **Deploy** and approve the permissions (Google shows an "unverified app" warning for your own script: click *Advanced → Go to … (unsafe)*; it's your own code).
4. Copy the **Web app URL** (ends in `/exec`).
5. Paste it into `config.js`:
   ```js
   window.SCRIPT_URL = 'https://script.google.com/macros/s/XXXX/exec';
   ```
6. Commit and push.

> If you later edit `Code.gs`, use **Deploy → Manage deployments → Edit → Version: New version** so the same URL keeps working.

### 3. Turn on GitHub Pages
In the GitHub repo: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`** → Save.
After a minute the form is live at `https://<your-username>.github.io/<repo-name>/`.

### 4. Make the QR code
Open `https://<your-username>.github.io/<repo-name>/qr.html`. It shows a QR code for the form; use **Download PNG** or **Print**.

Scan it with a phone, submit a test entry, and check the **Responses** tab in your sheet.

## Changing the form fields
Edit the fields in `index.html`. The `name` of each input becomes a column header in the sheet, and new columns are added automatically. Required fields are First Name, Last Name, Phone and Interested in Future Events (checked in both `index.html` and `Code.gs`, in `REQUIRED_FIELDS`). If you change `Code.gs`, redeploy a new version.

## Testing locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```
