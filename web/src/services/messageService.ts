import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  Timestamp
} from "firebase/firestore";
import { db } from "../config/firebase";

const COLLECTION_NAME = "messages";

export const createMessage = async (
  userId: string, 
  connectionId: string, 
  receptorsIds: string[], 
  content: string, 
  scheduledAt: Date | null
) => {
  const messageData = {
    userId,
    connectionId,
    receptorsIds,
    content,
    isScheduled: scheduledAt ? true : false,
    scheduledAt: scheduledAt ? Timestamp.fromDate(scheduledAt) : null,
    sentAt: scheduledAt ? null : serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, COLLECTION_NAME), messageData);
  return docRef.id;
};

export const updateMessage = async (
  messageId: string,
  connectionId: string,
  receptorsIds: string[],
  content: string,
  scheduledAt: Date | null
) => {
  const messageRef = doc(db, COLLECTION_NAME, messageId);
  await updateDoc(messageRef, {
    connectionId,
    receptorsIds,
    content,
    isScheduled: scheduledAt ? true : false,
    scheduledAt: scheduledAt ? Timestamp.fromDate(scheduledAt) : null,
    updatedAt: serverTimestamp(),
  });
};

export const deleteMessage = async (messageId: string) => {
  const messageRef = doc(db, COLLECTION_NAME, messageId);
  await deleteDoc(messageRef);
};

export const getMessagesQuery = (userId: string, filterScheduled?: boolean) => {
  if (filterScheduled !== undefined) {
    return query(
      collection(db, COLLECTION_NAME),
      where("userId", "==", userId),
      where("isScheduled", "==", filterScheduled),
      orderBy("createdAt", "desc")
    );
  }
  return query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
};
