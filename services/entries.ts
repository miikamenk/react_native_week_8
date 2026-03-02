import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  DocumentReference,
  DocumentSnapshot,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { db } from "../firebaseConfig";
import { Entry, EntryDraft } from "../types";

const entriesCollection = collection(db, "entries");

const toEntry = (snapshot: DocumentSnapshot<DocumentData>): Entry => {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    title: data?.title ?? "",
    body: data?.body ?? "",
    createdAt: data?.createdAt?.toDate?.() ?? new Date(),
    updatedAt: data?.updatedAt?.toDate?.() ?? new Date(),
  };
};

export const subscribeToEntries = (callback: (entries: Entry[]) => void) => {
  const entriesQuery = query(entriesCollection, orderBy("updatedAt", "desc"));
  return onSnapshot(
    entriesQuery,
    (snapshot) => {
      const entries = snapshot.docs.map(toEntry);
      callback(entries);
    },
    () => callback([]),
  );
};

export const subscribeToEntry = (
  id: string,
  callback: (entry: Entry | null) => void,
) => {
  const ref = doc(db, "entries", id);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        callback(null);
        return;
      }
      callback(toEntry(snapshot));
    },
    () => callback(null),
  );
};

export const getEntry = async (id: string): Promise<Entry | null> => {
  const snapshot = await getDoc(doc(db, "entries", id));
  if (!snapshot.exists()) {
    return null;
  }
  return toEntry(snapshot);
};

export const createEntry = async (draft: EntryDraft): Promise<string> => {
  const docRef: DocumentReference = await addDoc(entriesCollection, {
    ...draft,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateEntry = async (
  id: string,
  draft: EntryDraft,
): Promise<void> => {
  await updateDoc(doc(db, "entries", id), {
    ...draft,
    updatedAt: serverTimestamp(),
  });
};

export const deleteEntry = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, "entries", id));
};
