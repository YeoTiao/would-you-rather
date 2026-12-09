# Would You Rather — live phone game

- **Host screen** (laptop / projector): `your-site-url/host.html`
- **Players** (phones): `your-site-url/` — or scan the QR code on the host screen

Players need no account or app. Votes sync live through a free Firebase database.

---

## One-time setup (about 10 minutes)

### 1. Create a Firebase project
1. Go to https://console.firebase.google.com and sign in with any Google account.
2. **Create a project** → give it a name (e.g. `would-you-rather`) → turn off Google Analytics → **Create**.

### 2. Create the database
1. In the left menu: **Build → Realtime Database → Create Database**.
2. Location: **Singapore (asia-southeast1)** → Next.
3. Choose **Start in locked mode** → Enable.
4. Open the **Rules** tab, delete everything, paste the contents of `database.rules.json` from this folder, and press **Publish**.

### 3. Connect the site to your database
1. Click the gear icon next to *Project Overview* → **Project settings**.
2. Under *Your apps*, click the **web icon `</>`** → give it a nickname → **Register app** (don't tick Firebase Hosting).
3. Copy the `firebaseConfig = { ... }` block it shows you.
4. Open `firebase-config.js` in Notepad and replace the placeholder block with yours. Make sure it contains a `databaseURL` line (if not, copy the URL shown at the top of the Realtime Database page).
5. Save.

### 4. Put the site online
1. Go to https://app.netlify.com/drop and sign up free (so the site doesn't expire).
2. Drag this whole folder onto the page.
3. Netlify gives you a link like `https://something.netlify.app`. You can rename it under *Site configuration → Change site name*.

If your work laptop blocks any of these sites, do steps 1–4 on a personal laptop. After that, the work laptop only needs a browser to open `host.html`.

---

## Running the game
1. Open `https://your-site.netlify.app/host.html` on the laptop connected to the screen.
2. Everyone scans the QR code and types their name.
3. **Start game** → people vote → **Close voting** (only counts are shown, never names) → **Pick someone**.
4. The slot machine picks someone who chose the **less popular** option.
   - If nobody chose one option, it picks from the other.
   - If it's a tie, it picks from everyone.
   - **Pick again** won't repeat a person within the same question.
5. **Next question**, and repeat.

Other buttons: **Back / Skip** jump between questions (voting reopens fresh), **Edit questions** changes the list, **New game** clears players and votes (anyone with the page still open rejoins automatically). Do a quick test run with two or three phones, then press **New game** before the real thing.

## Changing questions
On the host screen press **Edit questions**. Format, one per line:

```
Title :: Option A | Option B
```

The title is optional. To change the built-in default list, edit `questions.js` and re-upload the folder to Netlify.

## Notes
- The host page isn't password-protected. Only share the main link (the QR code) with players.
- Opening the HTML files straight from your computer (double-click) won't work. They need to be served from the web, as in step 4.
- After the event you can delete the Firebase project if you like (Project settings → Delete project).
