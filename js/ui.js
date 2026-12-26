import { REACTIONS } from "./config.js";
import {
  toDate,
  formatTime,
  formatDateDivider,
  formatLastSeen,
  dateKey,
  getAccountByUid,
  getInitials,
  truncate,
  isNearBottom
} from "./utils.js";

const ICONS = {
  sun: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
  smile: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`,
  reply: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  clock: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2.2 1.4"/></svg>`,
  check: `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3.5 8.5 6.5 11.5 12.5 4.8"/></svg>`,
  doubleCheck: `<svg viewBox="0 0 18 16" width="15" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="1.8 8.6 4.8 11.6 10.6 4.8"/><polyline points="6.6 8.6 9.6 11.6 15.8 4.8"/></svg>`
};

export function createUI(callbacks) {
  const el = {
    bootView: document.getElementById("bootView"),
    loginView: document.getElementById("loginView"),
    passkeyView: document.getElementById("passkeyView"),
    chatView: document.getElementById("chatView"),
    loginThemeBtn: document.getElementById("loginThemeBtn"),
    passkeyThemeBtn: document.getElementById("passkeyThemeBtn"),
    chatThemeBtn: document.getElementById("chatThemeBtn"),
    lockBtn: document.getElementById("lockBtn"),
    togglePasswordBtn: document.getElementById("togglePasswordBtn"),
    usernameInput: document.getElementById("usernameInput"),
    passwordInput: document.getElementById("passwordInput"),
    loginNotice: document.getElementById("loginNotice"),
    loginError: document.getElementById("loginError"),
    loginBtn: document.getElementById("loginBtn"),
    passkeyNotice: document.getElementById("passkeyNotice"),
    passkeyError: document.getElementById("passkeyError"),
    pinDots: document.getElementById("pinDots"),
    keypad: document.getElementById("keypad"),
    passkeySignOutBtn: document.getElementById("passkeySignOutBtn"),
    peerAvatar: document.getElementById("peerAvatar"),
    peerOnlineDot: document.getElementById("peerOnlineDot"),
    peerName: document.getElementById("peerName"),
    peerStatus: document.getElementById("peerStatus"),
    messagesList: document.getElementById("messagesList"),
    typingBar: document.getElementById("typingBar"),
    typingText: document.getElementById("typingText"),
    jumpBottomBtn: document.getElementById("jumpBottomBtn"),
    unreadBadge: document.getElementById("unreadBadge"),
    replyPreview: document.getElementById("replyPreview"),
    replyPreviewAuthor: document.getElementById("replyPreviewAuthor"),
    replyPreviewText: document.getElementById("replyPreviewText"),
    cancelReplyBtn: document.getElementById("cancelReplyBtn"),
    composerForm: document.getElementById("composerForm"),
    messageInput: document.getElementById("messageInput"),
    sendBtn: document.getElementById("sendBtn"),
    composerMeta: document.getElementById("composerMeta"),
    charCount: document.getElementById("charCount"),
    reactionPicker: document.getElementById("reactionPicker"),
    deleteModal: document.getElementById("deleteModal"),
    cancelDeleteBtn: document.getElementById("cancelDeleteBtn"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),
    toast: document.getElementById("toast"),
    themeColorMeta: document.getElementById("themeColorMeta")
  };

  // Internal UI state
  let currentUid = null;
  let lastMessages = [];
  let rowNodes = new Map();
  let rowSigs = new Map();
  let dividerNodes = new Map();
  let initialRenderDone = false;
  let knownIncomingIds = new Set();
  let unreadCount = 0;
  let editingMessageId = null;
  let pendingDeleteId = null;
  let pickerTarget = null;
  let openActionsId = null;
  let toastTimer = null;
  let pinBuffer = "";
  let pinBusy = false;

  // Populate static button icons
  el.lockBtn.innerHTML = ICONS.lock;
  el.togglePasswordBtn.innerHTML = ICONS.eye;

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);
    if (el.themeColorMeta) {
      el.themeColorMeta.setAttribute(
        "content",
        resolved === "dark" ? "#0f1115" : "#f5f6f8"
      );
    }
    const icon = resolved === "dark" ? ICONS.sun : ICONS.moon;
    el.loginThemeBtn.innerHTML = icon;
    el.passkeyThemeBtn.innerHTML = icon;
    el.chatThemeBtn.innerHTML = icon;
    const label =
      resolved === "dark" ? "Switch to light mode" : "Switch to dark mode";
    el.loginThemeBtn.title = label;
    el.passkeyThemeBtn.title = label;
    el.chatThemeBtn.title = label;
    try {
      localStorage.setItem("notes_theme", resolved);
    } catch {
      // ignore storage errors
    }
  }

  function toggleTheme() {
    const current =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  applyTheme(
    document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light"
  );

  el.loginThemeBtn.addEventListener("click", toggleTheme);
  el.passkeyThemeBtn.addEventListener("click", toggleTheme);
  el.chatThemeBtn.addEventListener("click", toggleTheme);

  // Passkey dots & keypad helpers
  function renderPinDots() {
    const dots = el.pinDots.querySelectorAll(".pin-dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("filled", idx < pinBuffer.length);
    });
    el.pinDots.setAttribute(
      "aria-label",
      `${pinBuffer.length} of 4 digits entered`
    );
  }

  function setKeypadDisabled(disabled) {
    pinBusy = disabled;
    el.keypad.querySelectorAll("button").forEach((btn) => {
      btn.disabled = disabled;
    });
  }

  function clearPin() {
    pinBuffer = "";
    renderPinDots();
  }

  function showPasskeyError(message) {
    el.passkeyError.textContent = message;
    el.pinDots.classList.remove("shake");
    void el.pinDots.offsetWidth;
    el.pinDots.classList.add("shake");
    setTimeout(() => {
      el.pinDots.classList.remove("shake");
      clearPin();
      setKeypadDisabled(false);
    }, 380);
  }

  async function submitPinIfComplete() {
    if (pinBuffer.length < 4 || pinBusy) return;
    setKeypadDisabled(true);
    el.passkeyError.textContent = "";
    const entered = pinBuffer;
    if (callbacks.onPasskeySubmit) {
      await callbacks.onPasskeySubmit(entered);
    }
  }

  function appendPinDigit(digit) {
    if (pinBusy || el.passkeyView.hidden) return;
    if (!/^[0-9]$/.test(digit)) return;
    if (pinBuffer.length >= 4) return;
    pinBuffer += digit;
    el.passkeyError.textContent = "";
    renderPinDots();
    if (pinBuffer.length === 4) {
      submitPinIfComplete();
    }
  }

  el.keypad.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || btn.disabled) return;
    const key = btn.dataset.key;
    const action = btn.dataset.action;
    if (key !== undefined) {
      appendPinDigit(key);
    } else if (action === "backspace") {
      if (pinBusy) return;
      pinBuffer = pinBuffer.slice(0, -1);
      renderPinDots();
    } else if (action === "clear") {
      if (pinBusy) return;
      el.passkeyError.textContent = "";
      clearPin();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (el.passkeyView.hidden || pinBusy) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      appendPinDigit(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      pinBuffer = pinBuffer.slice(0, -1);
      renderPinDots();
    } else if (e.key === "Escape") {
      e.preventDefault();
      el.passkeyError.textContent = "";
      clearPin();
    }
  });

  // Show/hide password toggle
  el.togglePasswordBtn.addEventListener("click", () => {
    const hidden = el.passwordInput.type === "password";
    el.passwordInput.type = hidden ? "text" : "password";
    el.togglePasswordBtn.innerHTML = hidden ? ICONS.eyeOff : ICONS.eye;
    el.togglePasswordBtn.setAttribute(
      "aria-label",
      hidden ? "Hide password" : "Show password"
    );
    el.passwordInput.focus();
  });

  // View switchers
  function showBoot() {
    el.bootView.hidden = false;
    el.loginView.hidden = true;
    el.passkeyView.hidden = true;
    el.chatView.hidden = true;
  }

  function showLogin(notice = "") {
    resetChatState();
    el.bootView.hidden = true;
    el.loginView.hidden = false;
    el.passkeyView.hidden = true;
    el.chatView.hidden = true;
    el.passwordInput.value = "";
    el.passwordInput.type = "password";
    el.togglePasswordBtn.innerHTML = ICONS.eye;
    el.loginError.textContent = "";
    if (notice) {
      el.loginNotice.textContent = notice;
      el.loginNotice.hidden = false;
    } else {
      el.loginNotice.textContent = "";
      el.loginNotice.hidden = true;
    }
    requestAnimationFrame(() => el.usernameInput.focus());
  }

  function showPasskey(notice = "") {
    resetChatState();
    el.bootView.hidden = true;
    el.loginView.hidden = true;
    el.passkeyView.hidden = false;
    el.chatView.hidden = true;
    el.passkeyError.textContent = "";
    if (notice) {
      el.passkeyNotice.textContent = notice;
      el.passkeyNotice.hidden = false;
    } else {
      el.passkeyNotice.textContent = "";
      el.passkeyNotice.hidden = true;
    }
    clearPin();
    setKeypadDisabled(false);
  }

  function showChat(myUid, partnerDisplayName) {
    currentUid = myUid;
    el.bootView.hidden = true;
    el.loginView.hidden = true;
    el.passkeyView.hidden = true;
    el.chatView.hidden = false;

    const name = partnerDisplayName || "Contact";
    el.peerName.textContent = name;
    el.peerAvatar.textContent = getInitials(name);
    el.typingText.textContent = `${name} is typing`;

    el.messagesList.innerHTML = "";
    const loading = document.createElement("div");
    loading.className = "messages-state";
    loading.id = "messagesLoading";
    const spin = document.createElement("div");
    spin.className = "spinner";
    loading.appendChild(spin);
    el.messagesList.appendChild(loading);

    autoResizeComposer();
    updateSendButton();
    requestAnimationFrame(() => el.messageInput.focus());
  }

  function resetChatState() {
    currentUid = null;
    lastMessages = [];
    rowNodes.clear();
    rowSigs.clear();
    dividerNodes.clear();
    initialRenderDone = false;
    knownIncomingIds.clear();
    unreadCount = 0;
    editingMessageId = null;
    pendingDeleteId = null;
    pickerTarget = null;
    openActionsId = null;

    el.messagesList.innerHTML = "";
    el.typingBar.hidden = true;
    el.jumpBottomBtn.hidden = true;
    el.unreadBadge.hidden = true;
    el.replyPreview.hidden = true;
    el.reactionPicker.hidden = true;
    el.deleteModal.hidden = true;
    el.messageInput.value = "";
    autoResizeComposer();
    updateSendButton();
  }

  // Toast helper
  function showToast(message, isError = false, duration = 2600) {
    if (toastTimer) clearTimeout(toastTimer);
    el.toast.textContent = message;
    el.toast.classList.toggle("error", Boolean(isError));
    el.toast.hidden = false;
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, duration);
  }

  // Peer presence / typing header
  function updatePeerStatus({ online, typing, lastSeen }) {
    el.peerOnlineDot.hidden = !online;
    el.typingBar.hidden = !typing;

    el.peerStatus.classList.remove("online", "typing");
    if (typing) {
      el.peerStatus.textContent = "typing...";
      el.peerStatus.classList.add("typing");
    } else if (online) {
      el.peerStatus.textContent = "Online";
      el.peerStatus.classList.add("online");
    } else {
      el.peerStatus.textContent = formatLastSeen(lastSeen);
    }
  }

  // Composer helpers
  function autoResizeComposer() {
    el.messageInput.style.height = "auto";
    const next = Math.min(el.messageInput.scrollHeight, 140);
    el.messageInput.style.height = `${next}px`;
  }

  function updateSendButton() {
    const len = el.messageInput.value.length;
    el.sendBtn.disabled = el.messageInput.value.trim().length === 0;
    if (len >= 3500) {
      el.composerMeta.hidden = false;
      el.charCount.textContent = `${len} / 4000`;
    } else {
      el.composerMeta.hidden = true;
    }
  }

  function setReplyPreview(msg) {
    if (!msg) {
      el.replyPreview.hidden = true;
      return;
    }
    const author =
      msg.senderUid === currentUid
        ? "You"
        : getAccountByUid(msg.senderUid).displayName;
    el.replyPreviewAuthor.textContent = `Replying to ${author}`;
    el.replyPreviewText.textContent = truncate(msg.text, 100);
    el.replyPreview.hidden = false;
    el.messageInput.focus();
  }

  // Scroll helpers
  function scrollToBottom(smooth = false) {
    el.messagesList.scrollTo({
      top: el.messagesList.scrollHeight,
      behavior: smooth ? "smooth" : "auto"
    });
    unreadCount = 0;
    updateJumpButton();
  }

  function updateJumpButton() {
    const near = isNearBottom(el.messagesList);
    if (near) {
      unreadCount = 0;
      el.jumpBottomBtn.hidden = true;
      el.unreadBadge.hidden = true;
    } else {
      el.jumpBottomBtn.hidden = false;
      if (unreadCount > 0) {
        el.unreadBadge.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
        el.unreadBadge.hidden = false;
      } else {
        el.unreadBadge.hidden = true;
      }
    }
  }

  function isScrolledNearBottom() {
    return isNearBottom(el.messagesList);
  }

  el.messagesList.addEventListener("scroll", () => {
    closeReactionPicker();
    const near = isNearBottom(el.messagesList);
    updateJumpButton();
    if (near && callbacks.onReachBottom) {
      callbacks.onReachBottom();
    }
  });

  el.jumpBottomBtn.addEventListener("click", () => {
    scrollToBottom(true);
    if (callbacks.onReachBottom) callbacks.onReachBottom();
  });

  // Reaction picker popover
  function closeReactionPicker() {
    el.reactionPicker.hidden = true;
    pickerTarget = null;
  }

  function openReactionPicker(anchorEl, msg) {
    const currentEmoji = msg.reactions?.[currentUid] || null;
    el.reactionPicker.innerHTML = "";
    REACTIONS.forEach((emoji) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "reaction-option" + (currentEmoji === emoji ? " active" : "");
      btn.textContent = emoji;
      btn.setAttribute("aria-label", `React with ${emoji}`);
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onToggleReaction(msg.id, emoji, currentEmoji);
        closeReactionPicker();
      });
      el.reactionPicker.appendChild(btn);
    });

    el.reactionPicker.hidden = false;
    pickerTarget = msg.id;

    // Position smartly near anchor and clamp inside viewport
    const rect = anchorEl.getBoundingClientRect();
    const popRect = el.reactionPicker.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - popRect.width / 2;
    let top = rect.top - popRect.height - 8;

    left = Math.max(8, Math.min(left, window.innerWidth - popRect.width - 8));
    if (top < 8) {
      top = Math.min(rect.bottom + 8, window.innerHeight - popRect.height - 8);
    }

    el.reactionPicker.style.left = `${left}px`;
    el.reactionPicker.style.top = `${top}px`;
  }

  // Delete confirmation modal
  function openDeleteModal(messageId) {
    pendingDeleteId = messageId;
    el.deleteModal.hidden = false;
    el.confirmDeleteBtn.focus();
  }

  function closeDeleteModal() {
    pendingDeleteId = null;
    el.deleteModal.hidden = true;
  }

  el.cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  el.deleteModal.addEventListener("click", (e) => {
    if (e.target === el.deleteModal) closeDeleteModal();
  });
  el.confirmDeleteBtn.addEventListener("click", () => {
    const id = pendingDeleteId;
    closeDeleteModal();
    if (id && callbacks.onDelete) callbacks.onDelete(id);
  });

  // Global dismiss handlers
  document.addEventListener("click", (e) => {
    if (!el.reactionPicker.hidden && !el.reactionPicker.contains(e.target)) {
      closeReactionPicker();
    }
    if (openActionsId) {
      const openRow = rowNodes.get(openActionsId);
      if (openRow && !openRow.contains(e.target)) {
        openRow.classList.remove("actions-open");
        openActionsId = null;
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!el.deleteModal.hidden) {
        closeDeleteModal();
        return;
      }
      if (!el.reactionPicker.hidden) {
        closeReactionPicker();
        return;
      }
      if (editingMessageId) {
        cancelEdit();
        return;
      }
      if (!el.replyPreview.hidden && callbacks.onCancelReply) {
        callbacks.onCancelReply();
      }
    }
  });

  function cancelEdit() {
    editingMessageId = null;
    renderMessages(lastMessages, currentPartnerReadMs, false);
  }

  let currentPartnerReadMs = 0;

  function jumpToMessage(messageId) {
    const target = rowNodes.get(messageId);
    if (!target) {
      showToast("Original message not found.");
      return;
    }
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.remove("highlight");
    void target.offsetWidth; // restart highlight transition
    target.classList.add("highlight");
    setTimeout(() => target.classList.remove("highlight"), 1400);
  }

  function buildReceiptState(msg, partnerReadMs) {
    if (msg.pending || !msg.createdAt) return "pending";
    const createdMs = toDate(msg.createdAt)?.getTime() || 0;
    if (partnerReadMs && createdMs && partnerReadMs >= createdMs) {
      return "seen";
    }
    return "sent";
  }

  function computeMessageSignature(msg, grouped, receiptState, isEditing, showSeenCaption) {
    const reactionEntries = Object.entries(msg.reactions || {})
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([u, e]) => `${u}:${e}`)
      .join(",");
    const createdMs = toDate(msg.createdAt)?.getTime() || 0;
    const editedFlag = msg.editedAt ? 1 : 0;
    const replySig = msg.replyTo
      ? `${msg.replyTo.id}|${msg.replyTo.senderUid}|${msg.replyTo.text}`
      : "";
    return [
      msg.text,
      msg.deleted ? 1 : 0,
      createdMs,
      editedFlag,
      grouped ? 1 : 0,
      receiptState,
      isEditing ? 1 : 0,
      showSeenCaption ? 1 : 0,
      reactionEntries,
      replySig
    ].join("§");
  }

  function buildMessageRow(msg, grouped, receiptState, isEditing, showSeenCaption) {
    const isMine = msg.senderUid === currentUid;
    const row = document.createElement("div");
    row.className = "msg-row " + (isMine ? "mine" : "theirs");
    if (grouped) row.classList.add("grouped");
    if (msg.deleted) row.classList.add("deleted");
    if (openActionsId === msg.id) row.classList.add("actions-open");
    row.dataset.msgId = msg.id;

    const line = document.createElement("div");
    line.className = "msg-line";

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";

    if (msg.deleted) {
      const deletedSpan = document.createElement("span");
      deletedSpan.textContent = "Message deleted";
      bubble.appendChild(deletedSpan);
    } else if (isEditing) {
      const editWrap = document.createElement("div");
      editWrap.className = "inline-edit";

      const textarea = document.createElement("textarea");
      textarea.value = msg.text;
      textarea.maxLength = 4000;
      textarea.rows = Math.min(5, Math.max(1, msg.text.split("\n").length));
      textarea.setAttribute("aria-label", "Edit message");

      const controls = document.createElement("div");
      controls.className = "inline-edit-actions";

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "inline-edit-btn";
      cancelBtn.textContent = "Cancel";
      cancelBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        cancelEdit();
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "inline-edit-btn save";
      saveBtn.textContent = "Save";

      const commitEdit = () => {
        const nextText = textarea.value.trim();
        if (!nextText) {
          showToast("Message cannot be empty.", true);
          return;
        }
        editingMessageId = null;
        if (nextText === msg.text.trim()) {
          renderMessages(lastMessages, currentPartnerReadMs, false);
          return;
        }
        callbacks.onEdit(msg.id, nextText);
      };

      saveBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        commitEdit();
      });

      textarea.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          commitEdit();
        } else if (e.key === "Escape") {
          e.preventDefault();
          cancelEdit();
        }
      });

      textarea.addEventListener("input", () => {
        textarea.style.height = "auto";
        textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
      });

      controls.append(cancelBtn, saveBtn);
      editWrap.append(textarea, controls);
      bubble.appendChild(editWrap);

      requestAnimationFrame(() => {
        textarea.style.height = "auto";
        textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      });
    } else {
      // Optional reply quote block
      if (msg.replyTo && msg.replyTo.id) {
        const quoteBtn = document.createElement("button");
        quoteBtn.type = "button";
        quoteBtn.className = "msg-quote";
        quoteBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          jumpToMessage(msg.replyTo.id);
        });

        const quoteAuthor = document.createElement("span");
        quoteAuthor.className = "msg-quote-author";
        quoteAuthor.textContent =
          msg.replyTo.senderUid === currentUid
            ? "You"
            : getAccountByUid(msg.replyTo.senderUid).displayName;

        const quoteText = document.createElement("span");
        quoteText.className = "msg-quote-text";
        quoteText.textContent = msg.replyTo.text || "Message";

        quoteBtn.append(quoteAuthor, quoteText);
        bubble.appendChild(quoteBtn);
      }

      const textSpan = document.createElement("span");
      textSpan.className = "msg-text";
      textSpan.textContent = msg.text;
      bubble.appendChild(textSpan);

      // Meta footer (time, edited, receipt check)
      const meta = document.createElement("span");
      meta.className = "msg-meta";

      if (msg.editedAt) {
        const editedEl = document.createElement("span");
        editedEl.textContent = "edited";
        meta.appendChild(editedEl);
      }

      const timeStr = msg.createdAt ? formatTime(msg.createdAt) : "Sending";
      const timeEl = document.createElement("span");
      timeEl.textContent = timeStr;
      meta.appendChild(timeEl);

      if (isMine) {
        const receipt = document.createElement("span");
        receipt.className = "receipt-icon " + receiptState;
        if (receiptState === "pending") {
          receipt.innerHTML = ICONS.clock;
          receipt.title = "Sending";
        } else if (receiptState === "seen") {
          receipt.innerHTML = ICONS.doubleCheck;
          receipt.title = "Seen";
        } else {
          receipt.innerHTML = ICONS.check;
          receipt.title = "Sent";
        }
        meta.appendChild(receipt);
      }

      bubble.appendChild(meta);

      // Tap bubble on mobile to reveal/hide action bar
      bubble.addEventListener("click", (e) => {
        if (window.getSelection()?.toString()) return;
        if (e.target.closest("button")) return;
        if (openActionsId === msg.id) {
          row.classList.remove("actions-open");
          openActionsId = null;
        } else {
          if (openActionsId) {
            rowNodes.get(openActionsId)?.classList.remove("actions-open");
          }
          row.classList.add("actions-open");
          openActionsId = msg.id;
        }
      });
    }

    line.appendChild(bubble);

    // Floating hover / tap action bar (only on active non-editing messages)
    if (!msg.deleted && !isEditing) {
      const actions = document.createElement("div");
      actions.className = "msg-actions";

      const reactBtn = document.createElement("button");
      reactBtn.type = "button";
      reactBtn.className = "msg-action-btn";
      reactBtn.innerHTML = ICONS.smile;
      reactBtn.title = "React";
      reactBtn.setAttribute("aria-label", "React to message");
      reactBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (pickerTarget === msg.id && !el.reactionPicker.hidden) {
          closeReactionPicker();
        } else {
          openReactionPicker(reactBtn, msg);
        }
      });

      const replyBtn = document.createElement("button");
      replyBtn.type = "button";
      replyBtn.className = "msg-action-btn";
      replyBtn.innerHTML = ICONS.reply;
      replyBtn.title = "Reply";
      replyBtn.setAttribute("aria-label", "Reply to message");
      replyBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        row.classList.remove("actions-open");
        openActionsId = null;
        callbacks.onReply(msg);
      });

      actions.append(reactBtn, replyBtn);

      if (isMine && !msg.pending) {
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "msg-action-btn";
        editBtn.innerHTML = ICONS.edit;
        editBtn.title = "Edit";
        editBtn.setAttribute("aria-label", "Edit message");
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          row.classList.remove("actions-open");
          openActionsId = null;
          editingMessageId = msg.id;
          renderMessages(lastMessages, currentPartnerReadMs, false);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "msg-action-btn delete";
        deleteBtn.innerHTML = ICONS.trash;
        deleteBtn.title = "Delete";
        deleteBtn.setAttribute("aria-label", "Delete message");
        deleteBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          row.classList.remove("actions-open");
          openActionsId = null;
          openDeleteModal(msg.id);
        });

        actions.append(editBtn, deleteBtn);
      }

      line.appendChild(actions);
    }

    row.appendChild(line);

    // Reactions row below bubble
    if (!msg.deleted && msg.reactions && Object.keys(msg.reactions).length > 0) {
      const groupedReactions = new Map();
      for (const [reactorUid, emoji] of Object.entries(msg.reactions)) {
        if (!emoji) continue;
        if (!groupedReactions.has(emoji)) {
          groupedReactions.set(emoji, { count: 0, mine: false });
        }
        const entry = groupedReactions.get(emoji);
        entry.count += 1;
        if (reactorUid === currentUid) entry.mine = true;
      }

      if (groupedReactions.size > 0) {
        const reactRow = document.createElement("div");
        reactRow.className = "msg-reactions";
        const myEmoji = msg.reactions[currentUid] || null;

        groupedReactions.forEach((info, emoji) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "reaction-chip" + (info.mine ? " active" : "");
          chip.setAttribute("aria-label", `Toggle ${emoji} reaction`);

          const emo = document.createElement("span");
          emo.textContent = emoji;
          chip.appendChild(emo);

          if (info.count > 1) {
            const count = document.createElement("span");
            count.className = "reaction-count";
            count.textContent = String(info.count);
            chip.appendChild(count);
          }

          chip.addEventListener("click", (e) => {
            e.stopPropagation();
            callbacks.onToggleReaction(msg.id, emoji, myEmoji);
          });

          reactRow.appendChild(chip);
        });

        row.appendChild(reactRow);
      }
    }

    // Subtle "Seen" label under very latest outgoing message
    if (showSeenCaption) {
      const seenEl = document.createElement("div");
      seenEl.className = "seen-caption";
      seenEl.textContent = "Seen";
      row.appendChild(seenEl);
    }

    return row;
  }

  function renderMessages(messages, partnerReadAt, forceScroll = false) {
    lastMessages = messages;
    const partnerReadMs = toDate(partnerReadAt)?.getTime() || 0;
    currentPartnerReadMs = partnerReadMs;

    const wasNearBottom = isNearBottom(el.messagesList);
    const loadingEl = document.getElementById("messagesLoading");
    if (loadingEl) loadingEl.remove();

    // Empty state
    if (messages.length === 0) {
      rowNodes.clear();
      rowSigs.clear();
      dividerNodes.clear();
      el.messagesList.innerHTML = "";
      const empty = document.createElement("div");
      empty.className = "messages-state";
      const title = document.createElement("strong");
      title.textContent = "No messages yet";
      const sub = document.createElement("span");
      sub.textContent = "Say hello to start the conversation.";
      empty.append(title, sub);
      el.messagesList.appendChild(empty);
      initialRenderDone = true;
      return;
    }

    // Remove empty placeholder if present
    const emptyState = el.messagesList.querySelector(".messages-state");
    if (emptyState) emptyState.remove();

    // Detect brand new incoming messages while scrolled up
    let hasNewIncoming = false;
    let hasNewMine = false;
    for (const msg of messages) {
      if (!knownIncomingIds.has(msg.id)) {
        if (initialRenderDone) {
          if (msg.senderUid === currentUid) {
            hasNewMine = true;
          } else {
            hasNewIncoming = true;
            if (!wasNearBottom) unreadCount += 1;
          }
        }
        knownIncomingIds.add(msg.id);
      }
    }

    // Determine last outgoing message for subtle "Seen" label
    let lastOutgoingSeenId = null;
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.senderUid === currentUid) {
        if (!m.deleted && buildReceiptState(m, partnerReadMs) === "seen") {
          lastOutgoingSeenId = m.id;
        }
        break;
      }
    }

    // Build desired ordered sequence of DOM elements (dividers + rows)
    const activeIds = new Set();
    const activeDateKeys = new Set();
    const desiredSequence = [];
    let prevMsg = null;
    let prevDateKey = "";

    for (const msg of messages) {
      const msgDate = msg.createdAt ? toDate(msg.createdAt) : new Date();
      const dKey = dateKey(msgDate);

      if (dKey && dKey !== prevDateKey) {
        activeDateKeys.add(dKey);
        let divEl = dividerNodes.get(dKey);
        const label = formatDateDivider(msgDate);
        if (!divEl) {
          divEl = document.createElement("div");
          divEl.className = "date-divider";
          divEl.dataset.dateKey = dKey;
          dividerNodes.set(dKey, divEl);
        }
        if (divEl.textContent !== label) {
          divEl.textContent = label;
        }
        desiredSequence.push(divEl);
      }

      const prevTimeMs = prevMsg?.createdAt
        ? toDate(prevMsg.createdAt)?.getTime() || 0
        : 0;
      const curTimeMs = msg.createdAt ? toDate(msg.createdAt)?.getTime() || 0 : 0;
      const grouped =
        Boolean(prevMsg) &&
        prevMsg.senderUid === msg.senderUid &&
        dKey === prevDateKey &&
        !prevMsg.deleted &&
        !msg.deleted &&
        Math.abs(curTimeMs - prevTimeMs) < 5 * 60 * 1000;

      const receiptState =
        msg.senderUid === currentUid
          ? buildReceiptState(msg, partnerReadMs)
          : "";
      const isEditing = editingMessageId === msg.id && !msg.deleted;
      const showSeenCaption = msg.id === lastOutgoingSeenId;
      const sig = computeMessageSignature(
        msg,
        grouped,
        receiptState,
        isEditing,
        showSeenCaption
      );

      activeIds.add(msg.id);
      let rowEl = rowNodes.get(msg.id);

      // Don't rebuild an active inline edit node on unrelated snapshot updates
      if (isEditing && rowEl && rowEl.querySelector(".inline-edit")) {
        desiredSequence.push(rowEl);
      } else if (!rowEl || rowSigs.get(msg.id) !== sig) {
        const nextRow = buildMessageRow(
          msg,
          grouped,
          receiptState,
          isEditing,
          showSeenCaption
        );
        if (rowEl && rowEl.parentNode === el.messagesList) {
          el.messagesList.replaceChild(nextRow, rowEl);
        }
        rowEl = nextRow;
        rowNodes.set(msg.id, rowEl);
        rowSigs.set(msg.id, sig);
      }

      desiredSequence.push(rowEl);
      prevMsg = msg;
      prevDateKey = dKey;
    }

    // Remove deleted/stale message nodes & unused dividers
    for (const [id, node] of rowNodes.entries()) {
      if (!activeIds.has(id)) {
        node.remove();
        rowNodes.delete(id);
        rowSigs.delete(id);
      }
    }
    for (const [key, node] of dividerNodes.entries()) {
      if (!activeDateKeys.has(key)) {
        node.remove();
        dividerNodes.delete(key);
      }
    }

    // Ensure exact DOM order with minimal moves
    let cursor = el.messagesList.firstChild;
    for (const node of desiredSequence) {
      if (node !== cursor) {
        el.messagesList.insertBefore(node, cursor);
      } else {
        cursor = cursor.nextSibling;
      }
    }

    const shouldScroll =
      forceScroll || !initialRenderDone || hasNewMine || wasNearBottom;
    initialRenderDone = true;

    if (shouldScroll) {
      scrollToBottom(false);
    } else if (hasNewIncoming) {
      updateJumpButton();
    }
  }

  return {
    el,
    showBoot,
    showLogin,
    showPasskey,
    showPasskeyError,
    showChat,
    resetChatState,
    showToast,
    updatePeerStatus,
    autoResizeComposer,
    updateSendButton,
    setReplyPreview,
    renderMessages,
    scrollToBottom,
    isScrolledNearBottom
  };
}
