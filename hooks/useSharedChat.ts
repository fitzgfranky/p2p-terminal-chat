import { useState, useEffect, useCallback, useRef } from 'react';
import { Message, User } from '../types';

const MESSAGES_STORAGE_KEY = 'p2p-chat-messages';

const getStoredMessages = (): Message[] => {
  try {
    const storedMessages = localStorage.getItem(MESSAGES_STORAGE_KEY);
    return storedMessages ? JSON.parse(storedMessages) : [];
  } catch (error) {
    console.error("Failed to parse messages from localStorage", error);
    localStorage.removeItem(MESSAGES_STORAGE_KEY);
    return [];
  }
};

const useSharedChat = (currentUser: User) => {
  const [messages, setMessages] = useState<Message[]>(getStoredMessages);
  const lastMessagesRef = useRef<string>('');

  useEffect(() => {
    lastMessagesRef.current = localStorage.getItem(MESSAGES_STORAGE_KEY) || '[]';
    const interval = setInterval(() => {
      const storedMessagesJSON = localStorage.getItem(MESSAGES_STORAGE_KEY) || '[]';
      if (storedMessagesJSON !== lastMessagesRef.current) {
        lastMessagesRef.current = storedMessagesJSON;
        setMessages(JSON.parse(storedMessagesJSON));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const sendMessage = useCallback((text: string) => {
    if (!text.trim()) return;

    const newMessage: Message = {
      id: Date.now() + Math.random(),
      text,
      sender: currentUser,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };

    const currentMessages = getStoredMessages();
    const updatedMessages = [...currentMessages, newMessage];
    const updatedMessagesJSON = JSON.stringify(updatedMessages);

    localStorage.setItem(MESSAGES_STORAGE_KEY, updatedMessagesJSON);
    lastMessagesRef.current = updatedMessagesJSON;
    setMessages(updatedMessages);
  }, [currentUser]);

  const addSystemMessage = useCallback((text: string) => {
    const systemMessage: Message = {
      id: Date.now() + Math.random(),
      text,
      sender: { username: 'SYSTEM' },
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    
    const currentMessages = getStoredMessages();
    if (currentMessages.some(msg => msg.text === text && msg.sender.username === 'SYSTEM')) {
        return;
    }

    const updatedMessages = [...currentMessages, systemMessage];
    const updatedMessagesJSON = JSON.stringify(updatedMessages);
    localStorage.setItem(MESSAGES_STORAGE_KEY, updatedMessagesJSON);
    lastMessagesRef.current = updatedMessagesJSON;
    setMessages(updatedMessages);
  }, []);

  return { messages, sendMessage, addSystemMessage };
};

export default useSharedChat;