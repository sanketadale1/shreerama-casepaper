# श्रीरमा केस पेपर — Android APK सेटअप मार्गदर्शक

हे काम एकदाच करायचे आहे (साधारण १ तास). संगणकावर Chrome मधून करणे सोपे.
Do this once (about 1 hour), preferably on a computer in Chrome.

You need: one Google (Gmail) account for the clinic, and a free GitHub account.

---

## भाग १ — Firebase (ऑनलाइन डेटाबेस + लॉगिन) · Firebase: online database + login

All phones share patient records through Firebase (Google). The free plan is enough for a clinic.

1. Open **https://console.firebase.google.com** and sign in with the clinic Gmail.
2. **Create a project** → name: `shreerama-casepaper` → Google Analytics: **off** → Create.
3. **Firestore database**: left menu **Build → Firestore Database → Create database**
   - Location: **asia-south1 (Mumbai)**
   - Start in **production mode** → Create.
4. **Rules**: in Firestore, open the **Rules** tab. Delete everything there and paste the full contents of `firestore.rules` from this folder.
   - Replace the three example e-mails with your team's real e-mails (small letters).
   - Click **Publish**.
5. **Login**: left menu **Build → Authentication → Get started → Email/Password → Enable → Save**.
   - Go to the **Users** tab → **Add user** → enter each team member's e-mail and a password.
   - (Same e-mails as in the rules list.)
6. **App keys**: click the ⚙ gear (top left) → **Project settings** → scroll to **Your apps** → click the **</>** (Web) icon
   → nickname `casepaper` → **Register app**.
   - You'll see a block like `const firebaseConfig = { apiKey: "...", authDomain: "...", ... }`.
   - Open `www/firebase-config.js` from this folder and replace each `PASTE_...` value with your values. Save.
   - (These keys are not secret; the rules in step 4 are what protect the data.)

## भाग २ — GitHub वर APK बनवणे · Build the APK on GitHub (no software to install)

1. Make a free account at **https://github.com** and sign in.
2. Top-right **+** → **New repository** → name `shreerama-casepaper` → choose **Private** → **Create repository**.
3. On the new empty repository page click **uploading an existing file**.
4. Unzip `ShreeRama-CasePaper-Android.zip` on your computer, open the folder, select **everything inside it**
   (including the `.github` folder — in Windows turn on *View → Hidden items* if you can't see it) and drag it into the GitHub page.
   → **Commit changes**.
   - If drag-and-drop skips the `.github` folder: on GitHub click **Add file → Create new file**, type the name
     `.github/workflows/build-apk.yml`, paste the contents of that file, and commit.
5. Click the **Actions** tab → you'll see **Build APK** running (yellow dot). Wait about 6–8 minutes until it turns green ✓.
6. Click the finished run → at the bottom under **Artifacts** click **ShreeRama-CasePaper-APK** → a zip downloads.
   Inside is **ShreeRama-CasePaper.apk**.

Every time you change a file on GitHub (for example `firebase-config.js`), a new APK is built automatically.

## भाग ३ — फोनवर इन्स्टॉल · Install on Android phones

1. Send the APK to each phone (WhatsApp to yourself, Google Drive, or USB cable).
2. Tap the APK → Android asks to **allow installing from this source** → Allow → **Install**.
   (Play Protect may warn "unknown app" because it isn't from the Play Store — choose **Install anyway**.)
3. Open **श्रीरमा केस पेपर** → log in with the e-mail and password from Firebase step 5.
4. Updates: install the new APK over the old one. Data is safe because it's stored online.

## भाग ४ — जुनी माहिती आणणे · Bring your existing records

1. In the Android app, log in → **क्लिनिक माहिती** → **⬆ बॅकअप आयात करा**.
2. Choose `shreerama-backup-2026-11-30.json` (sent with this guide; it has the 6 cases you entered in the Claude version).
3. Later, if you keep using the Claude version for some days, take a fresh backup from it with **⬇ बॅकअप डाउनलोड** and import that instead. Import never overwrites newer records.

## रोजच्या वापरासाठी · Daily use

- Works on any Android phone or tablet. PC/iPhone: the Claude version keeps working, but it is a **separate** database — choose one to use for the clinic.
- PDF (prescription, receipt, backup): the app opens the Android **share** menu → choose **Print**, **WhatsApp**, or **Drive**.
- Voice typing: use the mic on the Android keyboard (Gboard).
- Internet: needed. With poor network, entries are kept on the phone and sync automatically when the network returns.
- **Backup**: once a month, **क्लिनिक माहिती → ⬇ बॅकअप डाउनलोड** → save to Google Drive.

## नवीन टीम सदस्य · Adding a team member

1. Firebase → Authentication → Users → **Add user**.
2. Firestore → Rules → add their e-mail to the list → **Publish**.
3. Send them the APK.

## Files in this folder (for a developer)

| File | Purpose |
|---|---|
| `www/` | The app (index.html built from the Claude version by `build-www.py`) |
| `www/firebase-config.js` | Your Firebase keys (step 1.6) |
| `www/platform.js` | Login, Firebase database, Android share/back button |
| `firestore.rules` | Who may read/write data |
| `.github/workflows/build-apk.yml` | Cloud build of the APK |
| `keystore/debug.keystore` | Fixed signing key so updates install over the old app — keep the repository **private** |
| `assets/` | App icon and splash (clinic logo) |

Build locally instead (Android Studio installed): `npm ci && npx cap add android && npx cap sync android && npx cap open android`, then **Build → Build APK**.

Costs: Firebase free plan covers 50,000 reads and 20,000 saves per day — enough for a busy OPD. If you ever exceed it, Firebase stops until the next day unless you switch to the pay-as-you-go plan (costs only a few rupees at clinic scale).
