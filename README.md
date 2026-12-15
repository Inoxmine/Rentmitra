# GharDar

Local rental marketplace for Maharashtra (launch: Jaysingpur and Kolhapur district).
Static web app (HTML, CSS, vanilla JavaScript) hosted on GitHub Pages, with Firebase Auth and Cloud Firestore as the backend.

Live: https://inoxmine.github.io/Rentmitra/

## Secrets: what is and is not in this code

- **No server secrets exist in this repo.** The app has no backend server, so there is nothing that needs a database URL, Stripe/SendGrid/Twilio/OpenAI key, OAuth client secret, JWT secret or service-account key.
- **The Firebase web config in `core.js` is public by design.** Firebase `apiKey`, `projectId` and `appId` identify the project; they are not passwords. Access is protected by:
  1. **Firestore Security Rules** (the real protection). Rules are published in the Firebase Console and must stay strict.
  2. **Google Cloud API key restrictions**: the key is limited to `https://inoxmine.github.io/*` (HTTP referrer).
- **Never commit** the Android signing keystore (`*.keystore`, `*.jks`), `signing-key-info.txt`, passwords, `.env` files, or service-account / Firebase Admin SDK JSON files. `.gitignore` blocks these names, but keep the originals in Google Drive or Gmail only.
- Firebase Admin SDK credentials must never be placed in this repo or in any browser-side file.

## Git history warning

Git keeps every old version of a file, even after it is deleted or changed.
The Firebase web `apiKey` appears in the history of this repo. That is expected for a public web key, so **it does not need rotation**.

**If you ever hardcode a real secret** (a password, a private key, a token, a database URL, a payment or email-service key):
1. **Rotate or revoke it immediately** in its provider's console. Do this before anything else.
2. Remove it from the code and move it to a server-side environment variable.
3. Deleting the line in a new commit is not enough, because the old value stays in history. Rotation is the only real fix.

## Setup notes

- Upload all files to the repository root. GitHub Pages serves `index.html`.
- After each change, bump the cache name in `sw.js` (for example `rentmitra-v45`) so phones load the new version.
- Admin login: use the separate admin link in the app. The founder account is set manually in Firebase; public signup can never create an admin.

## Contact

Founder: vk2340151@gmail.com
