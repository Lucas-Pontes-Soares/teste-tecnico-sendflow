import { useState, useEffect } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { getContactsByConnectionQuery, getAllContactsQuery } from '../services/contactService';
import type { Contact } from '../types';
import { useAuth } from './useAuth';

export const useContacts = (connectionId?: string) => {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!user) {
      setContacts([]);
      setLoading(false);
      return;
    }

    const q = connectionId 
      ? getContactsByConnectionQuery(user.uid, connectionId)
      : getAllContactsQuery(user.uid);
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const contactsData: Contact[] = [];
      querySnapshot.forEach((doc) => {
        contactsData.push({ id: doc.id, ...doc.data() } as Contact);
      });
      setContacts(contactsData);
      setLoading(false);
    }, (err) => {
      console.error("Error listening to contacts:", err);
      setError(err as Error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, connectionId]);

  return { contacts, loading, error };
};
