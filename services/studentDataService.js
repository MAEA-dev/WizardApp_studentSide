import { doc, getDocFromServer } from "firebase/firestore";

import { normalizeCharacterPartData } from "../data/characterParts";
import { auth, db } from "./firebaseConfig";
import { updateLoginStreak } from "./dailyStreakService";

import {
  getStudentCache,
  saveStudentCache,
  clearStudentCache,
} from "./studentCacheService";

const STUDENT_PROFILE_TIMEOUT_MS = 12000;

export const getLoggedInStudentUid = () => {
  return auth.currentUser?.uid || null;
};

export const requireStudentUid = () => {
  const uid = getLoggedInStudentUid();

  if (!uid) {
    throw new Error("No logged in student.");
  }

  return uid;
};

export const getStudentRef = (uid) => {
  return doc(db, "users", uid);
};

export const getStudentFromFirebase = async () => {
  const uid = requireStudentUid();
  const studentRef = getStudentRef(uid);

  const snapshot = await getDocFromServer(studentRef);

  if (!snapshot.exists()) {
    throw new Error("Student data not found.");
  }

  return {
    uid,
    ...snapshot.data(),
  };
};

export const cacheAndReturnStudent = async (student) => {
  if (!student?.uid) return null;

  const normalizedStudent = normalizeCharacterPartData(student);
  await saveStudentCache(student.uid, normalizedStudent);

  return normalizedStudent;
};

export const loadStudentCacheFirst = async () => {
  const uid = requireStudentUid();
  const cachedStudent = await getStudentCache(uid);
  return normalizeCharacterPartData(cachedStudent);
};

export const syncStudentFromFirebase = async () => {
  const firebaseStudent = await getStudentFromFirebase();

  return cacheAndReturnStudent(firebaseStudent);
};

export const prepareStudentAfterLogin = async () => {
  let timeoutId;
  const startedAt = Date.now();
  const preparation = (async () => {
    const student = await syncStudentFromFirebase();

    if (!student) return student;

    return student;
  })();

  preparation.then(
    () => {
      console.info(`[Firebase timing] Student profile sync completed in ${Date.now() - startedAt} ms.`);
    },
    (error) => {
      console.warn(
        `[Firebase timing] Student profile sync failed after ${Date.now() - startedAt} ms (${error?.code || "unknown"}).`
      );
    }
  );

  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      console.warn(
        `[Firebase timing] Student profile sync exceeded ${STUDENT_PROFILE_TIMEOUT_MS} ms.`
      );
      const error = new Error(
        `Firebase did not return your student profile within ${STUDENT_PROFILE_TIMEOUT_MS / 1000} seconds. Wi-Fi may still be connected; please retry.`
      );
      error.code = "app/connection-timeout";
      reject(error);
    }, STUDENT_PROFILE_TIMEOUT_MS);
  });

  try {
    const student = await Promise.race([preparation, timeout]);
    if (!student) return student;

    try {
      const streakData = await updateLoginStreak();
      return cacheAndReturnStudent({ ...student, ...streakData });
    } catch (error) {
      console.warn("Could not update daily login streak:", error);
      return student;
    }
  } finally {
    clearTimeout(timeoutId);
  }
};

export const clearStudentLocalData = async () => {
  const uid = getLoggedInStudentUid();

  if (!uid) return;

  await clearStudentCache(uid);
};
