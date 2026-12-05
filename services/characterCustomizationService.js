import {
  doc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import {
  CHARACTER_PART_PRICES,
  getOwnedCharacterParts,
  hasAura,
  hasHair,
  hasRobe,
  hasSpellbook,
  normalizeCharacterPartData,
} from "../data/characterParts";
import { auth, db } from "./firebaseConfig";
import { saveStudentCache } from "./studentCacheService";

const PART_VALIDATORS = {
  hair: hasHair,
  robe: hasRobe,
  aura: hasAura,
  spellbook: hasSpellbook,
};

const saveUpdatedStudent = async (uid, result, action) => {
  const cachedStudent = await saveStudentCache(uid, result.student);

  if (!cachedStudent) {
    console.error(
      `${action}, but the student cache could not be refreshed.`
    );
  }

  return result;
};

const equipCharacterPart = async (
  slot,
  partKey,
  partId,
  label
) => {
  const uid = auth.currentUser?.uid;

  if (!uid) {
    throw new Error(`Sign in to change your ${label}.`);
  }

  if (!PART_VALIDATORS[slot](partId)) {
    throw new Error(`This ${label} is unavailable.`);
  }

  const studentRef = doc(db, "users", uid);
  const result = await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(studentRef);

    if (!snapshot.exists()) {
      throw new Error("Student data not found.");
    }

    const studentData = snapshot.data();
    const ownedCharacterParts = getOwnedCharacterParts(studentData);

    if (!ownedCharacterParts[slot].includes(partId)) {
      throw new Error(`You need to buy this ${label} before equipping it.`);
    }

    const existingEquippedParts =
      studentData.equippedParts &&
      typeof studentData.equippedParts === "object" &&
      !Array.isArray(studentData.equippedParts)
        ? studentData.equippedParts
        : {};
    const normalizedStudent = normalizeCharacterPartData({
      ...studentData,
      ownedCharacterParts,
      equippedParts: {
        ...existingEquippedParts,
        [partKey]: partId,
      },
    });

    transaction.update(studentRef, {
      equippedParts: normalizedStudent.equippedParts,
      updatedAt: serverTimestamp(),
    });

    return { student: normalizedStudent };
  });

  return saveUpdatedStudent(uid, result, `${label} equipped`);
};

export const equipRobe = (robeId) =>
  equipCharacterPart("robe", "robeId", robeId, "robe");

export const equipHair = (hairId) =>
  equipCharacterPart("hair", "hairId", hairId, "hair style");

export const equipAura = (auraId) =>
  equipCharacterPart("aura", "auraId", auraId, "aura");

export const equipSpellbook = (spellbookId) =>
  equipCharacterPart("spellbook", "spellbookId", spellbookId, "spellbook");

export const purchaseCharacterPart = async (slot, partId) => {
  const uid = auth.currentUser?.uid;

  if (!uid) {
    throw new Error("Sign in to buy gear.");
  }

  if (!PART_VALIDATORS[slot]?.(partId)) {
    throw new Error("This gear is unavailable.");
  }

  const price = CHARACTER_PART_PRICES[slot];
  const studentRef = doc(db, "users", uid);
  const result = await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(studentRef);

    if (!snapshot.exists()) {
      throw new Error("Student data not found.");
    }

    const studentData = snapshot.data();
    const ownedCharacterParts = getOwnedCharacterParts(studentData);

    if (ownedCharacterParts[slot].includes(partId)) {
      throw new Error("You already own this gear.");
    }

    const currentGold = Number(studentData.gold);
    const gold = Number.isFinite(currentGold) ? Math.max(0, currentGold) : 0;

    if (gold < price) {
      throw new Error(`You need ${price} Gold to buy this gear.`);
    }

    const nextOwnedCharacterParts = {
      ...ownedCharacterParts,
      [slot]: [...ownedCharacterParts[slot], partId],
    };
    const normalizedStudent = normalizeCharacterPartData({
      ...studentData,
      gold: gold - price,
      ownedCharacterParts: nextOwnedCharacterParts,
    });

    transaction.update(studentRef, {
      gold: gold - price,
      ownedCharacterParts: nextOwnedCharacterParts,
      equippedParts: normalizedStudent.equippedParts,
      updatedAt: serverTimestamp(),
    });

    return {
      student: normalizedStudent,
      goldSpent: price,
    };
  });

  return saveUpdatedStudent(uid, result, "Gear purchased");
};
