import React, { useState, useEffect, useRef } from 'react';
import { User, Message } from '../types';
import MessageDisplay from './MessageDisplay';
import TerminalInput from './TerminalInput';
import useSharedChat from '../hooks/useSharedChat';
import useWebSocketChat from '../hooks/useWebSocketChat';

interface ChatScreenProps {
  currentUser: User;
  onLogout: () => void;
}

// Auto-detect the WebSocket URL for deployment
const getWebSocketURL = () => {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}`;
};

const ChatScreen: React.FC<ChatScreenProps> = ({ currentUser, onLogout }) => {
  const [isNetworkMode, setIsNetworkMode] = useState(false);
  const [serverUrl, setServerUrl] = useState(getWebSocketURL());
  
  const localChat = useSharedChat(currentUser);
  const networkChat = useWebSocketChat(currentUser);

  const { messages, sendMessage, addSystemMessage } = isNetworkMode ? networkChat : localChat;
  
  const messageEndRef = useRef<HTMLDivElement>(null);
  const [shareFeedback, setShareFeedback] = useState<string>('');

  useEffect(() => {
    if (!isNetworkMode) {
      localChat.addSystemMessage(`User <${currentUser.username}> connected to localnet.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isNetworkMode]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (text: string) => {
    if (text.trim()) {
      sendMessage(text);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setShareFeedback('URL Copied!');
      setTimeout(() => setShareFeedback(''), 2000);
    }).catch(() => {
      setShareFeedback('Failed to copy.');
      setTimeout(() => setShareFeedback(''), 2000);
    });
  };

  const handleConnect = () => {
    if (serverUrl) {
      networkChat.connect(serverUrl);
    }
  };
  
  const getStatus = () => {
    if (isNetworkMode) {
      if (networkChat.isConnected) return <span className="text-cyan-400">CONNECTED (NETWORK)</span>;
      if (networkChat.connectionStatus.includes('Connecting')) return <span className="text-yellow-400">{networkChat.connectionStatus}</span>;
      return <span className="text-red-500">{networkChat.connectionStatus}</span>
    }
    return <span className="text-cyan-400">CONNECTED (LOCAL)</span>;
  };

  return (
    <div className="h-screen w-screen flex flex-col p-2 md:p-4">
      <header className="border-b-2 border-green-700 pb-2 mb-2">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-xl">> P2P CHAT [SESSION ACTIVE]</h1>
                <p className="text-gray-400">
                    // Logged in as: {currentUser.username} | Status: {getStatus()}
                </p>
            </div>
            <div className="flex items-center">
                <button onClick={handleShare} className="bg-blue-700 text-black p-2 h-10 hover:bg-blue-500 border border-blue-400 mr-4">SHARE</button>
                <button onClick={onLogout} className="bg-red-700 text-black p-2 h-10 hover:bg-red-500 border border-red-400">LOGOUT</button>
            </div>
        </div>
        {shareFeedback && <p className="text-sm text-yellow-400 text-right">{shareFeedback}</p>}

        {/* Network Controls */}
        <div className="mt-2 border-t border-green-800 pt-2 flex items-center gap-4 text-sm">
           <label className="flex items-center cursor-pointer">
              <span className="mr-2">// {isNetworkMode ? 'Network Mode' : 'Local Mode'}</span>
              <div className="relative">
                <input type="checkbox" checked={isNetworkMode} onChange={() => setIsNetworkMode(!isNetworkMode)} className="sr-only" />
                <div className="block bg-gray-600 w-10 h-6 rounded-full"></div>
                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${isNetworkMode ? 'transform translate-x-full bg-green-400' : ''}`}></div>
              </div>
            </label>
            {isNetworkMode && (
              <div className="flex-grow flex items-center gap-2">
                <input
                  type="text"
                  value={serverUrl}
                  onChange={(e) => setServerUrl(e.target.value)}
                  className="bg-gray-900 text-green-400 border border-green-700 p-1 flex-grow focus:outline-none focus:ring-1 focus:ring-green-500"
                  placeholder="ws://your-server-ip:8080"
                  disabled={networkChat.isConnected}
                />
                {!networkChat.isConnected ? (
                  <button onClick={handleConnect} className="bg-green-700 text-black px-3 py-1 hover:bg-green-500 border border-green-400">CONNECT</button>
                ) : (
                  <button onClick={networkChat.disconnect} className="bg-yellow-600 text-black px-3 py-1 hover:bg-yellow-400 border border-yellow-300">DISCONNECT</button>
                )}
              </div>
            )}
        </div>
      </header>

      <main className="flex-grow overflow-y-auto pr-2">
        {messages.map((msg) => (
          <MessageDisplay key={msg.id} message={msg} currentUser={currentUser} />
        ))}
        <div ref={messageEndRef} />
      </main>

      <footer className="mt-2">
        <TerminalInput user={currentUser} onSend={handleSendMessage} />
      </footer>
    </div>
  );
};

export default ChatScreen;
