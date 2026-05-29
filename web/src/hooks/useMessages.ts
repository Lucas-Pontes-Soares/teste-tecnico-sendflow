import { useState, useEffect } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { getMessagesQuery } from '../services/messageService';
import type { Message } from '../types';
import { useAuth } from './useAuth';

export const useMessages = (filterScheduled?: boolean) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!user) {
      setMessages([]);
      setLoading(false);
      return;
    }

    const q = getMessagesQuery(user.uid, filterScheduled);
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const messagesData: Message[] = [];
      querySnapshot.forEach((doc) => {
        messagesData.push({ id: doc.id, ...doc.data() } as Message);
      });
      setMessages(messagesData);
      setLoading(false);
    }, (err) => {
      console.error("Error listening to messages:", err);
      setError(err as Error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, filterScheduled]);

  return { messages, loading, error };
};
