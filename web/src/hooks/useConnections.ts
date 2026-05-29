import { useState, useEffect } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { getConnectionsQuery } from '../services/connectionService';
import type { Connection } from '../types';
import { useAuth } from './useAuth';

export const useConnections = () => {
  const { user } = useAuth();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!user) {
      setConnections([]);
      setLoading(false);
      return;
    }

    const q = getConnectionsQuery(user.uid);
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const connectionsData: Connection[] = [];
      querySnapshot.forEach((doc) => {
        connectionsData.push({ id: doc.id, ...doc.data() } as Connection);
      });
      setConnections(connectionsData);
      setLoading(false);
    }, (err) => {
      console.error("Error listening to connections:", err);
      setError(err as Error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return { connections, loading, error };
};
