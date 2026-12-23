import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from '@react-native-firebase/firestore';

export const db = getFirestore();

/**
 * Firestore only resolves a write once the backend acknowledges it. When the
 * device is offline (or the backend is unreachable) we still want the
 * optimistic UI to move: the SDK keeps the write queued in local persistence
 * and retries it automatically. This helper caps how long a screen waits for
 * that ack.
 */
const WRITE_ACK_TIMEOUT_MS = 400;

export function queueWrite<T>(promise: Promise<T>): Promise<T | undefined> {
  promise.catch(() => undefined);
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(undefined), WRITE_ACK_TIMEOUT_MS);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(undefined);
      }
    );
  });
}

export const firestore = {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
};

export function userRef(uid: string) {
  return doc(db, 'users', uid);
}

export function userSubcollection(uid: string, name: string) {
  return collection(db, 'users', uid, name);
}
