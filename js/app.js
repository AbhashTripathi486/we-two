import {
  auth,
  persistenceReady,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "./firebase.js";

import { ALLOWED_UIDS, PRIVACY } from "./config.js";

import {
  ensureRoom,
  subscribeMessages,
  subscribePartnerMeta,
  sendMessage,
  editMessage,
  deleteMessage,
  toggleReaction,
  setOnlineStatus,
  setTypingStatus,
  markAsRead
} from "./chat.js";

import {
  resolveLoginEmail,
  getPartnerUid,
  toDate,
  throttle
} from "./utils.js";

import { createUI } from "./ui.js";

// Keep tab title completely neutral at all times.
document.title = PRIVACY.neutralTitle;

// Runtime state
let activeUser = null;
let partnerUid = null;
let replyTarget = null;
let latestMessages = [];
let latestPartnerMeta = null;

let unsubMessages = null;
let unsubPartnerMeta = null;
let presenceTimer = null;
let statusRefreshTimer = null;
let idleTimer = null;
let typingStopTimer = null;
let isCurrentlyTyping = false;
let lastTypingSentAt = 0;
let pendingLogoutNotice = "";
let lastMarkedReadMsgId = null;

const ui = createUI({
  onReply(msg) {
    replyTarget = {
      id: msg.id,
      senderUid: msg.senderUid,
      text: msg.text
    };
    ui.setReplyPreview(msg);
  },

  onCancelReply() {
    clearReply();
  },

  async onEdit(messageId, newText) {
    try {
      await editMessage(messageId, newText);
    } catch (err) {
      console.error(err);
      ui.showToast(err.message || "Could not edit message.", true);
    }
  },

  async onDelete(messageId) {
    try {
      await deleteMessage(messageId);
      if (replyTarget?.id === messageId) clearReply();
      ui.showToast("Message deleted");
    } catch (err) {
      console.error(err);
      ui.showToast("Could not delete message.", true);
    }
  },

  async onToggleReaction(messageId, emoji, currentEmoji) {
    if (!activeUser) return;
    try {
      await toggleReaction(messageId, activeUser.uid, emoji, currentEmoji);
    } catch (err) {
      console.error(err);
      ui.showToast("Could not update reaction.", true);
    }
  },

  onReachBottom() {
    maybeMarkAsRead();
  }
});

function clearReply() {
  replyTarget = null;
  ui.setReplyPreview(null);
}

function computeAndRenderPeerStatus() {
  if (!activeUser) return;
  const now = Date.now();
  const meta = latestPartnerMeta;
  if (!meta) {
    ui.updatePeerStatus({ online: false, typing: false, lastSeen: null });
    return;
  }

  const lastSeenDate = toDate(meta.lastSeen);
  const lastSeenMs = lastSeenDate ? lastSeenDate.getTime() : 0;
  const online =
    meta.online === true && now - lastSeenMs <= PRIVACY.onlineThresholdMs;

  const typingAtMs = toDate(meta.typingAt)?.getTime() || 0;
  const typing =
    meta.typing === true &&
    now - typingAtMs <= PRIVACY.typingTimeoutMs + 2000;

  ui.updatePeerStatus({ online, typing, lastSeen: lastSeenDate });
}

const throttledMarkAsRead = throttle(async (uid) => {
  if (!activeUser || activeUser.uid !== uid) return;
  try {
    await markAsRead(uid);
  } catch (err) {
    console.warn("Could not mark as read:", err);
  }
}, 800);

function maybeMarkAsRead() {
  if (!activeUser) return;
  if (document.visibilityState !== "visible") return;
  if (!ui.isScrolledNearBottom()) return;

  const latestIncoming = [...latestMessages]
    .reverse()
    .find((m) => m.senderUid !== activeUser.uid && !m.deleted);

  if (!latestIncoming) return;
  if (latestIncoming.id === lastMarkedReadMsgId) return;

  lastMarkedReadMsgId = latestIncoming.id;
  throttledMarkAsRead(activeUser.uid);
}

function stopTypingNow() {
  if (typingStopTimer) {
    clearTimeout(typingStopTimer);
    typingStopTimer = null;
  }
  if (isCurrentlyTyping && activeUser) {
    isCurrentlyTyping = false;
    lastTypingSentAt = 0;
    setTypingStatus(activeUser.uid, false).catch(() => {});
  }
}

function handleTypingActivity() {
  if (!activeUser) return;
  const hasText = ui.el.messageInput.value.trim().length > 0;
  if (!hasText) {
    stopTypingNow();
    return;
  }

  const now = Date.now();
  if (!isCurrentlyTyping || now - lastTypingSentAt >= PRIVACY.typingHeartbeatMs) {
    isCurrentlyTyping = true;
    lastTypingSentAt = now;
    setTypingStatus(activeUser.uid, true).catch(() => {});
  }

  if (typingStopTimer) clearTimeout(typingStopTimer);
  typingStopTimer = setTimeout(() => {
    stopTypingNow();
  }, PRIVACY.typingTimeoutMs);
}

// Idle auto-lock timer
function resetIdleTimer() {
  if (!activeUser) return;
  if (idleTimer) clearTimeout(idleTimer);
  const timeoutMs = PRIVACY.idleTimeoutMinutes * 60 * 1000;
  idleTimer = setTimeout(() => {
    lockAndSignOut("Locked after inactivity.");
  }, timeoutMs);
}

const onUserActivity = throttle(() => {
  resetIdleTimer();
}, 1000);

function startSessionMonitors(uid) {
  resetIdleTimer();
  ["pointerdown", "keydown", "touchstart", "mousemove"].forEach((evt) => {
    document.addEventListener(evt, onUserActivity, { passive: true });
  });

  // Initial online heartbeat
  if (document.visibilityState === "visible") {
    setOnlineStatus(uid, true).catch(() => {});
  }

  presenceTimer = setInterval(() => {
    if (activeUser && document.visibilityState === "visible") {
      setOnlineStatus(activeUser.uid, true).catch(() => {});
    }
  }, PRIVACY.presenceHeartbeatMs);

  statusRefreshTimer = setInterval(() => {
    computeAndRenderPeerStatus();
  }, 15_000);
}

function stopSessionMonitors() {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
  if (presenceTimer) {
    clearInterval(presenceTimer);
    presenceTimer = null;
  }
  if (statusRefreshTimer) {
    clearInterval(statusRefreshTimer);
    statusRefreshTimer = null;
  }
  if (typingStopTimer) {
    clearTimeout(typingStopTimer);
    typingStopTimer = null;
  }
  ["pointerdown", "keydown", "touchstart", "mousemove"].forEach((evt) => {
    document.removeEventListener(evt, onUserActivity);
  });
}

function teardownSubscriptions() {
  if (unsubMessages) {
    unsubMessages();
    unsubMessages = null;
  }
  if (unsubPartnerMeta) {
    unsubPartnerMeta();
    unsubPartnerMeta = null;
  }
}

async function lockAndSignOut(notice = "") {
  pendingLogoutNotice = notice;
  const uid = activeUser?.uid;
  stopTypingNow();
  stopSessionMonitors();
  teardownSubscriptions();

  if (uid) {
    // Best-effort offline update with a short timeout so sign-out never hangs
    await Promise.race([
      setOnlineStatus(uid, false).catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 600))
    ]);
  }

  try {
    await signOut(auth);
  } catch (err) {
    console.error(err);
    ui.showToast("Could not sign out cleanly.", true);
  }
}

async function startChatSession(user) {
  activeUser = user;
  partnerUid = getPartnerUid(user.uid);
  latestMessages = [];
  latestPartnerMeta = null;
  lastMarkedReadMsgId = null;

  ui.showChat(user.uid, partnerUid);
  startSessionMonitors(user.uid);

  try {
    await ensureRoom();
  } catch (err) {
    console.error(err);
    ui.showToast("Could not open conversation. Check Firestore rules.", true, 4000);
  }

  teardownSubscriptions();

  unsubPartnerMeta = subscribePartnerMeta(
    partnerUid,
    (meta) => {
      latestPartnerMeta = meta;
      computeAndRenderPeerStatus();
      ui.renderMessages(latestMessages, meta?.lastReadAt || null, false);
    },
    (err) => {
      console.error("Meta listener error:", err);
    }
  );

  unsubMessages = subscribeMessages(
    (messages) => {
      latestMessages = messages;
      ui.renderMessages(messages, latestPartnerMeta?.lastReadAt || null, false);
      maybeMarkAsRead();
    },
    (err) => {
      console.error("Messages listener error:", err);
      ui.showToast("Unable to load messages.", true, 4000);
    }
  );
}

// Visibility & page lifecycle
document.addEventListener("visibilitychange", () => {
  if (!activeUser) return;
  if (document.visibilityState === "visible") {
    resetIdleTimer();
    setOnlineStatus(activeUser.uid, true).catch(() => {});
    maybeMarkAsRead();
  } else {
    stopTypingNow();
    setOnlineStatus(activeUser.uid, false).catch(() => {});
  }
});

window.addEventListener("pagehide", () => {
  if (activeUser) {
    setOnlineStatus(activeUser.uid, false).catch(() => {});
  }
});

// Login form submit
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const rawUsername = ui.el.usernameInput.value;
  const password = ui.el.passwordInput.value;
  ui.el.loginError.textContent = "";

  const resolved = resolveLoginEmail(rawUsername);
  if (resolved.error) {
    ui.el.loginError.textContent = resolved.error;
    return;
  }

  if (!password) {
    ui.el.loginError.textContent = "Please enter your password.";
    return;
  }

  ui.el.loginBtn.disabled = true;
  ui.el.loginBtn.textContent = "Signing in...";

  try {
    await persistenceReady;
    const cred = await signInWithEmailAndPassword(auth, resolved.email, password);

    if (!ALLOWED_UIDS.includes(cred.user.uid)) {
      await signOut(auth);
      ui.el.loginError.textContent = "This account does not have access.";
      return;
    }

    ui.el.usernameInput.value = "";
    ui.el.passwordInput.value = "";
  } catch (err) {
    console.error(err);
    if (
      err.code === "auth/invalid-credential" ||
      err.code === "auth/wrong-password" ||
      err.code === "auth/user-not-found" ||
      err.code === "auth/invalid-email"
    ) {
      ui.el.loginError.textContent = "Incorrect username or password.";
    } else if (err.code === "auth/too-many-requests") {
      ui.el.loginError.textContent =
        "Too many attempts. Please wait a moment and try again.";
    } else {
      ui.el.loginError.textContent = "Could not sign in. Please try again.";
    }
  } finally {
    ui.el.loginBtn.disabled = false;
    ui.el.loginBtn.textContent = "Sign in";
  }
});

// Lock / Sign out button
ui.el.lockBtn.addEventListener("click", () => {
  lockAndSignOut("");
});

// Cancel reply button
ui.el.cancelReplyBtn.addEventListener("click", () => {
  clearReply();
  ui.el.messageInput.focus();
});

// Composer input & auto-grow + typing indicator
ui.el.messageInput.addEventListener("input", () => {
  ui.autoResizeComposer();
  ui.updateSendButton();
  handleTypingActivity();
});

ui.el.messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (!ui.el.sendBtn.disabled) {
      ui.el.composerForm.requestSubmit();
    }
  }
});

// Send message
ui.el.composerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!activeUser) return;

  const text = ui.el.messageInput.value.trim();
  if (!text) return;

  const currentReply = replyTarget;

  // Clear input immediately for snappy feel
  ui.el.messageInput.value = "";
  ui.autoResizeComposer();
  ui.updateSendButton();
  clearReply();
  stopTypingNow();
  resetIdleTimer();

  try {
    await sendMessage(activeUser.uid, text, currentReply);
    ui.scrollToBottom(true);
  } catch (err) {
    console.error(err);
    // Restore unsent draft so nothing is lost
    ui.el.messageInput.value = text;
    if (currentReply) {
      replyTarget = currentReply;
      ui.setReplyPreview(currentReply);
    }
    ui.autoResizeComposer();
    ui.updateSendButton();
    ui.showToast(err.message || "Message could not be sent.", true);
  } finally {
    ui.el.messageInput.focus();
  }
});

// Auth state listener (wait for session persistence setup first)
persistenceReady.finally(() => {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      activeUser = null;
      partnerUid = null;
      latestMessages = [];
      latestPartnerMeta = null;
      replyTarget = null;
      stopSessionMonitors();
      teardownSubscriptions();
      const notice = pendingLogoutNotice;
      pendingLogoutNotice = "";
      ui.showLogin(notice);
      return;
    }

    if (!ALLOWED_UIDS.includes(user.uid)) {
      await signOut(auth);
      pendingLogoutNotice = "This account does not have access.";
      return;
    }

    if (activeUser && activeUser.uid === user.uid) return;
    await startChatSession(user);
  });
});
