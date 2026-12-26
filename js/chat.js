import {
  db,
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  deleteField
} from "./firebase.js";

import { ALLOWED_UIDS, ROOM_ID, MESSAGE_MAX_LENGTH } from "./config.js";

const roomDocRef = () => doc(db, "chats", ROOM_ID);
const messagesColRef = () => collection(db, "chats", ROOM_ID, "messages");
const messageDocRef = (messageId) =>
  doc(db, "chats", ROOM_ID, "messages", messageId);
const metaDocRef = (uid) => doc(db, "chats", ROOM_ID, "meta", uid);

export async function ensureRoom() {
  const ref = roomDocRef();
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      participants: [...ALLOWED_UIDS],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }
}

export function subscribeMessages(onUpdate, onError) {
  const q = query(messagesColRef(), orderBy("createdAt", "asc"));
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      const items = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          senderUid: data.senderUid || "",
          text: typeof data.text === "string" ? data.text : "",
          createdAt: data.createdAt || null,
          editedAt: data.editedAt || null,
          deleted: data.deleted === true,
          deletedAt: data.deletedAt || null,
          replyTo: data.replyTo || null,
          reactions: data.reactions && typeof data.reactions === "object"
            ? data.reactions
            : {},
          pending: docSnap.metadata.hasPendingWrites === true
        });
      });
      onUpdate(items, snapshot.metadata);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribePartnerMeta(partnerUid, onUpdate, onError) {
  if (!partnerUid) return () => {};
  return onSnapshot(
    metaDocRef(partnerUid),
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(snapshot.data());
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function sendMessage(uid, rawText, replyTo = null) {
  const text = String(rawText || "").trim();
  if (!text) throw new Error("Message cannot be empty.");
  if (text.length > MESSAGE_MAX_LENGTH) {
    throw new Error(`Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`);
  }

  const replyPayload = replyTo
    ? {
        id: replyTo.id,
        senderUid: replyTo.senderUid,
        text: String(replyTo.text || "").slice(0, 240)
      }
    : null;

  const docRef = await addDoc(messagesColRef(), {
    senderUid: uid,
    text,
    createdAt: serverTimestamp(),
    editedAt: null,
    deleted: false,
    replyTo: replyPayload,
    reactions: {}
  });

  // Best-effort room timestamp update (keeps room doc fresh).
  setDoc(
    roomDocRef(),
    { updatedAt: serverTimestamp() },
    { merge: true }
  ).catch(() => {});

  return docRef.id;
}

export async function editMessage(messageId, rawText) {
  const text = String(rawText || "").trim();
  if (!text) throw new Error("Message cannot be empty.");
  if (text.length > MESSAGE_MAX_LENGTH) {
    throw new Error(`Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`);
  }

  await updateDoc(messageDocRef(messageId), {
    text,
    editedAt: serverTimestamp()
  });
}

export async function deleteMessage(messageId) {
  await updateDoc(messageDocRef(messageId), {
    text: "",
    deleted: true,
    deletedAt: serverTimestamp(),
    reactions: {},
    replyTo: null
  });
}

export async function toggleReaction(messageId, uid, emoji, currentEmoji) {
  const fieldPath = `reactions.${uid}`;
  if (currentEmoji === emoji) {
    await updateDoc(messageDocRef(messageId), {
      [fieldPath]: deleteField()
    });
  } else {
    await updateDoc(messageDocRef(messageId), {
      [fieldPath]: emoji
    });
  }
}

export async function setOnlineStatus(uid, online) {
  if (!uid) return;
  const payload = {
    online: Boolean(online),
    lastSeen: serverTimestamp()
  };
  if (!online) {
    payload.typing = false;
    payload.typingAt = null;
  }
  await setDoc(metaDocRef(uid), payload, { merge: true });
}

export async function setTypingStatus(uid, isTyping) {
  if (!uid) return;
  await setDoc(
    metaDocRef(uid),
    {
      typing: Boolean(isTyping),
      typingAt: isTyping ? serverTimestamp() : null,
      lastSeen: serverTimestamp()
    },
    { merge: true }
  );
}

export async function markAsRead(uid) {
  if (!uid) return;
  await setDoc(
    metaDocRef(uid),
    {
      lastReadAt: serverTimestamp(),
      lastSeen: serverTimestamp()
    },
    { merge: true }
  );
}
