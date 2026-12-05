# Pinky Promise

**"I'll send you the pics later." Pinky promise.**

Everyone says it after a night out. Nobody does it. Pinky Promise makes it happen automatically.

1. The host starts a roll and shows a QR code.
2. Friends scan it and take one selfie. No app, no account.
3. Anyone drops in the night's photos.
4. Each friend's "envelope" fills with only the photos they're in, live, with a darkroom-style develop animation.

Built at the Draki Pink Hackathon (San Francisco, Dec 4 2026).

## How it works

- **Mobile web app** – one `index.html`, no build step. Opens from a link or QR code; add to home screen for an app icon.
- **Face matching in the browser** – [`@vladmandic/face-api`](https://github.com/vladmandic/face-api). Selfies use a light detector so phones join fast; group photos use SSD MobileNet plus a zoomed second pass over overlapping quarters to catch small, far-away faces. Hosts can tag by hand as a fallback.
- **Supabase** – Postgres for rolls, members and photos, Storage for images, Realtime so prints appear the moment they're uploaded.
- **OpenAI via TrustedRouter** – `api/caption.js` (Vercel function) looks at a friend's prints and writes the one-line caption on their envelope. Requests go through TrustedRouter (OpenAI-compatible, no prompt logging) when `TRUSTEDROUTER_API_KEY` is set, with OpenAI directly as fallback.
- **Vercel** – hosting.

## Run it

Database: run `supabase/schema.sql` in a Supabase project and put its URL and publishable key at the top of `index.html`.

Static site: serve the folder (`npx serve .`) or deploy to Vercel. For captions, set `OPENAI_API_KEY` in the Vercel project's environment variables.

## Privacy

Friends opt in by taking their own selfie. Matching only ever compares faces against people who joined that roll. The demo database is open for the hackathon; production would add row-level security per roll.

## Native app (iPhone / Android)

`app/` is an Expo app that wraps Pinky Promise in a native shell with haptics.

```bash
cd app
npm install
npx expo start --tunnel   # scan the QR code with the iPhone camera → opens in Expo Go
```
