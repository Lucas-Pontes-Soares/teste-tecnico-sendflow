export interface User {
  uid: string;
  email: string;
  name: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Connection {
  id: string;
  userId: string;
  name: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Contact {
  id: string;
  userId: string;
  connectionId: string;
  name: string;
  phone: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Message {
  id: string;
  userId: string;
  connectionId: string;
  receptorsIds: string[];
  content: string;
  isScheduled: boolean;
  scheduledAt?: any;
  sentAt?: any;
  createdAt?: any;
  updatedAt?: any;
}


