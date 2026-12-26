import { ACCOUNTS, ALLOWED_UIDS, AUTH_EMAIL_DOMAIN } from "./config.js";

export function toDate(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatTime(date) {
  const d = toDate(date);
  if (!d) return "";
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function dateKey(date) {
  const d = toDate(date);
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isSameDay(a, b) {
  if (!a || !b) return false;
  return dateKey(a) === dateKey(b);
}

export function formatDateDivider(date) {
  const d = toDate(date);
  if (!d) return "";
  const now = new Date();
  if (isSameDay(d, now)) return "Today";

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(d, yesterday)) return "Yesterday";

  const opts =
    d.getFullYear() === now.getFullYear()
      ? { weekday: "short", month: "short", day: "numeric" }
      : { month: "short", day: "numeric", year: "numeric" };

  return d.toLocaleDateString([], opts);
}

export function formatLastSeen(date, nowMs = Date.now()) {
  const d = toDate(date);
  if (!d) return "Offline";

  const diffMs = Math.max(0, nowMs - d.getTime());
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);

  if (diffSec < 60) return "Last seen just now";
  if (diffMin < 60) return `Last seen ${diffMin}m ago`;

  const now = new Date(nowMs);
  if (isSameDay(d, now)) {
    return `Last seen today at ${formatTime(d)}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(d, yesterday)) {
    return `Last seen yesterday at ${formatTime(d)}`;
  }

  const label = d.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {})
  });
  return `Last seen ${label}`;
}

export function resolveLoginEmail(rawIdentifier) {
  const value = String(rawIdentifier || "").trim().toLowerCase();
  if (!value) {
    return { error: "Please enter your username." };
  }

  if (value.includes("@")) {
    return { email: value };
  }

  const matchEntry = Object.entries(ACCOUNTS).find(
    ([username]) => username.toLowerCase() === value
  );

  if (matchEntry) {
    const [, account] = matchEntry;
    if (account.email && account.email.trim()) {
      return { email: account.email.trim().toLowerCase() };
    }
    return {
      error: `Add an email for "${matchEntry[0]}" in js/config.js, or sign in with your email.`
    };
  }

  if (AUTH_EMAIL_DOMAIN) {
    return { email: `${value}@${AUTH_EMAIL_DOMAIN}` };
  }

  return { error: "Incorrect username or password." };
}

export function getAccountByEmail(email) {
  const clean = String(email || "").trim().toLowerCase();
  if (!clean) return null;
  const entry = Object.entries(ACCOUNTS).find(
    ([, acc]) => acc.email && acc.email.trim().toLowerCase() === clean
  );
  return entry ? { username: entry[0], ...entry[1] } : null;
}

export function getAccountByUid(uid) {
  const entry = Object.entries(ACCOUNTS).find(([, acc]) => acc.uid === uid);
  if (!entry) {
    return { username: "user", uid, displayName: "Contact" };
  }
  return { username: entry[0], ...entry[1] };
}

export function getPartnerAccount(user) {
  const myEmail = String(user?.email || "").trim().toLowerCase();
  if (myEmail) {
    const otherByEmail = Object.entries(ACCOUNTS).find(
      ([, acc]) => acc.email && acc.email.trim().toLowerCase() !== myEmail
    );
    if (otherByEmail) return { username: otherByEmail[0], ...otherByEmail[1] };
  }
  const partnerUid = getPartnerUid(user?.uid);
  return getAccountByUid(partnerUid);
}

export function getPartnerUid(myUid) {
  return ALLOWED_UIDS.find((id) => id !== myUid) || null;
}

export async function hashPasskey(salt, pin) {
  if (!window.crypto?.subtle) {
    throw new Error("Passcode unlock requires HTTPS or localhost.");
  }
  const encoded = new TextEncoder().encode(`${salt}:${pin}`);
  const digest = await window.crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyUserPasskey(user, pin) {
  const account =
    getAccountByEmail(user?.email) || getAccountByUid(user?.uid);
  if (!account || !account.passkeyHash || !account.passkeySalt) {
    return false;
  }
  const computed = await hashPasskey(account.passkeySalt, String(pin || ""));
  return computed === account.passkeyHash;
}

export function getInitials(name) {
  const clean = String(name || "?").trim();
  if (!clean) return "?";
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function truncate(text, max = 90) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).trimEnd() + "…";
}

export function throttle(fn, waitMs) {
  let lastRun = 0;
  let timer = null;

  return function throttled(...args) {
    const now = Date.now();
    const remaining = waitMs - (now - lastRun);
    if (remaining <= 0) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      lastRun = now;
      fn.apply(this, args);
    } else if (!timer) {
      timer = setTimeout(() => {
        lastRun = Date.now();
        timer = null;
        fn.apply(this, args);
      }, remaining);
    }
  };
}

export function isNearBottom(el, threshold = 96) {
  if (!el) return true;
  return el.scrollHeight - el.scrollTop - el.clientHeight <= threshold;
}
