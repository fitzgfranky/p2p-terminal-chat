import { useState, useCallback, useRef } from 'react';
import { Message, User } from '../types';

const useWebSocketChat = (currentUser: User) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Disconnected');
  const webSocketRef = useRef<WebSocket | null>(null);

  const addSystemMessage = useCallback((text: string) => {
     const systemMessage: Message = {
      id: Date.now() + Math.random(),
      text,
      sender: { username: 'SYSTEM' },
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setMessages(prev => [...prev, systemMessage]);
  }, []);

  const connect = useCallback((url: string) => {
    if (webSocketRef.current) {
      return; // Already connected or connecting
    }
    
    setMessages([]);
    addSystemMessage(`Connecting to ${url}...`);
    setConnectionStatus(`Connecting...`);

    const ws = new WebSocket(url);
    webSocketRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      setConnectionStatus('Connected');
      addSystemMessage(`Connection established with server.`);
      addSystemMessage(`User <${currentUser.username}> joined the network.`);
    };

    ws.onmessage = (event) => {
      try {
        const receivedMessage: Message = JSON.parse(event.data);
        setMessages(prev => [...prev, receivedMessage]);
      } catch (error) {
        console.error('Failed to parse incoming message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket Error:', error);
      addSystemMessage('Connection error. Check server address and console.');
      setConnectionStatus('Error');
    };

    ws.onclose = () => {
      setIsConnected(false);
      setConnectionStatus('Disconnected');
      addSystemMessage('Disconnected from server.');
      webSocketRef.current = null;
    };
  }, [addSystemMessage, currentUser.username]);

  const disconnect = useCallback(() => {
    webSocketRef.current?.close();
  }, []);

  const sendMessage = useCallback((text: string) => {
    if (!text.trim() || !webSocketRef.current || webSocketRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    const newMessage: Message = {
      id: Date.now() + Math.random(),
      text,
      sender: currentUser,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };

    webSocketRef.current.send(JSON.stringify(newMessage));
    // Add own message to the list immediately for better UX
    setMessages(prev => [...prev, newMessage]);
  }, [currentUser]);

  return { messages, sendMessage, addSystemMessage, connect, disconnect, isConnected, connectionStatus };
};

export default useWebSocketChat;
