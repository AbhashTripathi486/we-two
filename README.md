# Study Notes — Setup Guide

A minimal, discreet 1-on-1 real-time chat app built with vanilla HTML/CSS/JS and Firebase (`twofold-chat`).

## Features
- **Username & password login** (backed by Firebase Auth; direct email login also works)
- **Discreet browser presence:** neutral tab title & icon (`Study Notes`), session-only login (auto-signs out when the tab closes), and idle auto-lock (10 min default)
- **Clean light & dark mode** toggle
- **Full core chat features:**
  - Real-time messaging with date dividers & grouped bubbles
  - Reply to messages (click a quote to jump to the original)
  - Emoji reactions (toggleable, synced per user)
  - Inline message editing (no browser popups)
  - Soft delete for everyone (with clean in-app confirmation modal)
  - Live typing indicator
  - Online / Last seen status
  - Sent & Seen read receipts
  - Scroll-to-bottom button with unread badge

## 1. Configure Usernames & Display Names
Open [js/config.js](js/config.js) and fill in the Firebase Auth email and preferred display name for each account inside `ACCOUNTS`:

```js
export const ACCOUNTS = {
  yourname: {
    email: "your-firebase-email@example.com",
    uid: "JPW9q400AthxTFcMSnEyROuHouL2",
    displayName: "Your Name"
  },
  hername: {
    email: "her-firebase-email@example.com",
    uid: "EYZYhmwFMTQKDr8CpnlWysH8CeY2",
    displayName: "Her Name"
  }
};
```

> Until the emails are added in `ACCOUNTS`, you can still sign in using the full email address directly.

## 2. Apply Firestore Security Rules
1. Open the [Firebase Console](https://console.firebase.google.com/) → **twofold-chat** → **Firestore Database** → **Rules**.
2. Paste the contents of [firestore.rules](firestore.rules) and click **Publish**.

This ensures only the two allowed UIDs can read/write messages, users can only edit/delete their own messages, and each user can only toggle their own reaction.

## 3. Run Locally
Because the app uses ES modules, serve the folder over HTTP (don't open `index.html` via `file://`):

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## 4. Deploy (Free)
You can host this static folder for free on **Firebase Hosting**, **Netlify**, **Vercel**, or **GitHub Pages**.

## Project Structure
- `index.html` — App shell (login, chat, reaction popover, delete modal)
- `css/style.css` — Light/dark theme variables & responsive layout
- `js/config.js` — Firebase config, allowed UIDs, usernames, privacy timings
- `js/firebase.js` — Centralized Firebase SDK (`12.7.0`) setup with session-only persistence
- `js/utils.js` — Date/time formatting, login resolution, helpers
- `js/chat.js` — Firestore data layer (messages, reactions, presence, typing, read receipts)
- `js/ui.js` — Incremental DOM renderer, inline edit, modals, theme toggle
- `js/app.js` — Auth controller, idle auto-lock, visibility lifecycle
- `firestore.rules` — Server-side Firestore security rules
