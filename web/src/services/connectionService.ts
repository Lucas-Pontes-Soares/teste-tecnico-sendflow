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

const COLLECTION_NAME = "connections";

export const createConnection = async (userId: string, name: string) => {
  const connectionData = {
    userId,
    name,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, COLLECTION_NAME), connectionData);
  return docRef.id;
};

export const updateConnection = async (connectionId: string, name: string) => {
  const connectionRef = doc(db, COLLECTION_NAME, connectionId);
  await updateDoc(connectionRef, {
    name,
    updatedAt: serverTimestamp(),
  });
};

export const deleteConnection = async (connectionId: string) => {
  const connectionRef = doc(db, COLLECTION_NAME, connectionId);
  await deleteDoc(connectionRef);
};

export const getConnectionsQuery = (userId: string) => {
  return query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
};
