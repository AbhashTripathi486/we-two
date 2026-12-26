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

// Username -> Firebase Auth email & 4-digit passkey hash mapping.
// Note: Verify that each UID matches the right email in Firebase Console -> Authentication.
// (Passcodes are stored as salted SHA-256 hashes, not plaintext.)
export const ACCOUNTS = {
  me: {
    email: "yoursss03@gmail.com",
    uid: "JPW9q400AthxTFcMSnEyROuHouL2",
    displayName: "Me",
    passkeySalt: "notes-key-v1:yoursss03@gmail.com",
    passkeyHash: "7686e802ce29296c382d695c4fdbd9e3b01f2ebdc077e2a6e2595bbb822341d6"
  },
  her: {
    email: "chukkuuu16@gmail.com",
    uid: "EYZYhmwFMTQKDr8CpnlWysH8CeY2",
    displayName: "Her",
    passkeySalt: "notes-key-v1:chukkuuu16@gmail.com",
    passkeyHash: "259286d90a08514af200a92e78eea09467f3fafcb18948657f2d64028799a274"
  }
};

// Optional fallback: if someone types a username not listed in ACCOUNTS
// and you created Auth emails like "username@your-domain.local", set it here.
export const AUTH_EMAIL_DOMAIN = "";

// Privacy & discreet browser behavior.
export const PRIVACY = {
  neutralTitle: "Study Notes",
  idleTimeoutMinutes: 10,
  maxPasskeyAttempts: 5,
  presenceHeartbeatMs: 30_000,
  onlineThresholdMs: 75_000,
  typingTimeoutMs: 3_500,
  typingHeartbeatMs: 2_000
};

// Quick reactions shown in the message action popover.
export const REACTIONS = ["❤️", "😂", "👍", "😮", "😢", "🙏"];

export const MESSAGE_MAX_LENGTH = 4000;
