import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp 
} from "firebase/firestore";
import { db } from "../config/firebase";

const COLLECTION_NAME = "contacts";

export const createContact = async (userId: string, connectionId: string, name: string, phone: string) => {
  const contactData = {
    userId,
    connectionId,
    name,
    phone,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, COLLECTION_NAME), contactData);
  return docRef.id;
};

export const updateContact = async (contactId: string, name: string, phone: string) => {
  const contactRef = doc(db, COLLECTION_NAME, contactId);
  await updateDoc(contactRef, {
    name,
    phone,
    updatedAt: serverTimestamp(),
  });
};

export const deleteContact = async (contactId: string) => {
  const contactRef = doc(db, COLLECTION_NAME, contactId);
  await deleteDoc(contactRef);
};

export const getContactsByConnectionQuery = (userId: string, connectionId: string) => {
  return query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId),
    where("connectionId", "==", connectionId),
    orderBy("createdAt", "desc")
  );
};

export const getAllContactsQuery = (userId: string) => {
  return query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
};
