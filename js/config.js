// App & Firebase configuration.
// Keep this file updated with the two allowed accounts' usernames and emails.

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyASH-nXWVHn-CUs0REtYEn-_PEk6njlZ8E",
  authDomain: "twofold-chat.firebaseapp.com",
  projectId: "twofold-chat",
  storageBucket: "twofold-chat.firebasestorage.app",
  messagingSenderId: "203007140640",
  appId: "1:203007140640:web:3e6919e361128eda99ed45"
};

// Strictly allowed Firebase Auth UIDs (must also match firestore.rules).
export const ALLOWED_UIDS = [
  "JPW9q400AthxTFcMSnEyROuHouL2",
  "EYZYhmwFMTQKDr8CpnlWysH8CeY2"
];

// Deterministic single private room shared by the two allowed accounts.
export const ROOM_ID = [...ALLOWED_UIDS].sort().join("_");

// Username -> Firebase Auth email mapping.
// Fill in each account's Firebase Auth email so login works with just a username.
// (Signing in with the full email directly also works.)
export const ACCOUNTS = {
  me: {
    email: "",
    uid: "JPW9q400AthxTFcMSnEyROuHouL2",
    displayName: "Me"
  },
  her: {
    email: "",
    uid: "EYZYhmwFMTQKDr8CpnlWysH8CeY2",
    displayName: "Her"
  }
};

// Optional fallback: if someone types a username not listed in ACCOUNTS
// and you created Auth emails like "username@your-domain.local", set it here.
export const AUTH_EMAIL_DOMAIN = "";

// Privacy & discreet browser behavior.
export const PRIVACY = {
  neutralTitle: "Study Notes",
  idleTimeoutMinutes: 10,
  presenceHeartbeatMs: 30_000,
  onlineThresholdMs: 75_000,
  typingTimeoutMs: 3_500,
  typingHeartbeatMs: 2_000
};

// Quick reactions shown in the message action popover.
export const REACTIONS = ["❤️", "😂", "👍", "😮", "😢", "🙏"];

export const MESSAGE_MAX_LENGTH = 4000;
