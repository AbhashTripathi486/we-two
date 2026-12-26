# Study Notes — Setup Guide

A minimal, discreet 1-on-1 real-time chat app built with vanilla HTML/CSS/JS and Firebase (`twofold-chat`).

## Features
- **Username & password login + 4-digit passcode unlock** — sign in once with your username (or email) + Firebase password; after that, unlock instantly with your 4-digit passcode keypad
- **Discreet browser presence:** neutral tab title & icon (`Study Notes`), locked behind the 4-digit passcode on every tab reopen/refresh (no messages loaded while locked), 10-minute idle auto-lock, and a **Sign out** button to completely clear the saved session from Chrome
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

## 1. Verify Accounts & Passcodes
Open [js/config.js](js/config.js) to confirm:
- Each account's `uid` matches the right email in **Firebase Console → Authentication**.
- Both usernames (`me` / `her`) and `displayName` values are set how you like.

How the **4-digit passcode** works:
- First login on a browser uses username (or email) + Firebase password.
- Every reload, tab reopen, or idle lock returns to the **4-digit keypad** (no messages are loaded or displayed until unlocked).
- After **5 wrong passcode attempts**, the app automatically signs out completely to the full password login.
- Tapping the header **Lock** button returns to the keypad; tapping **Sign out & use password** clears the saved session completely from Chrome.
- Passcodes are stored in `js/config.js` as salted SHA-256 hashes (not plaintext). Note that a 4-digit client-side passcode is a convenience lock — real account security is enforced by Firebase Auth & [firestore.rules](firestore.rules).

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
