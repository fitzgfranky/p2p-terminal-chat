import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [registeredUsers, setRegisteredUsers] = useState<string[]>([]);

  const fetchRegisteredUsers = () => {
    try {
      const storedUsers = JSON.parse(localStorage.getItem('p2p-chat-users') || '{}');
      setRegisteredUsers(Object.keys(storedUsers));
    } catch {
      setRegisteredUsers([]);
    }
  };

  useEffect(() => {
    fetchRegisteredUsers();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    if (username.length < 3 || password.length < 4) {
      setError('Error: Username must be > 2 chars, Password must be > 3 chars.');
      return;
    }

    if (isLoginView) {
      // Simulate login
      const storedUsers = JSON.parse(localStorage.getItem('p2p-chat-users') || '{}');
      if (storedUsers[username] && storedUsers[username] === password) {
        setFeedback(`Access granted for user: ${username}`);
        setTimeout(() => onLogin({ username }), 1000);
      } else {
        setError('Access Denied: Invalid credentials.');
      }
    } else {
      // Simulate signup
      const storedUsers = JSON.parse(localStorage.getItem('p2p-chat-users') || '{}');
      if (storedUsers[username]) {
        setError('Error: Username already exists.');
      } else {
        storedUsers[username] = password;
        localStorage.setItem('p2p-chat-users', JSON.stringify(storedUsers));
        fetchRegisteredUsers(); // Update user list
        setFeedback(`User account created for: ${username}. Logging in...`);
        setTimeout(() => onLogin({ username }), 1000);
      }
    }
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md border-2 border-green-500 p-6">
        <h1 className="text-2xl mb-4">> SECURE P2P TERMINAL</h1>
        <p className="mb-6 text-gray-400">
          // {isLoginView ? 'Awaiting user authentication' : 'Awaiting new user registration'}
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="username">> USERNAME:</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              className="w-full bg-gray-900 text-green-400 border border-green-700 p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-green-500"
              autoComplete="off"
            />
          </div>
          <div className="mb-6">
            <label htmlFor="password">> PASSWORD:</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-900 text-green-400 border border-green-700 p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          {error && <p className="text-red-500 mb-4">> {error}</p>}
          {feedback && <p className="text-blue-400 mb-4">> {feedback}</p>}
          <button type="submit" className="w-full bg-green-700 text-black p-2 hover:bg-green-500 border border-green-400">
            {isLoginView ? 'EXECUTE LOGIN' : 'CREATE ACCOUNT'}
          </button>
        </form>
        <button
          onClick={() => {
            setIsLoginView(!isLoginView);
            setError(null);
            setFeedback(null);
          }}
          className="w-full mt-4 text-green-400 hover:underline"
        >
          {isLoginView ? 'Need an account? > Sign Up' : 'Have an account? > Login'}
        </button>

        <div className="mt-6 text-xs text-gray-500 text-center border-t border-green-800 pt-4">
          <p className="font-bold">// HOW THIS WORKS</p>
          <p>// Local Mode: Chat with users on this exact browser window.</p>
          <p>// Network Mode: Connect to a local server to chat with others on your Wi-Fi.</p>
          <p>// No data is sent over the public internet.</p>
        </div>

        {isLoginView && registeredUsers.length > 0 && (
           <div className="mt-4 border-t border-green-800 pt-4">
               <p className="text-gray-400">// Known Local Users:</p>
               <div className="flex flex-wrap gap-2 mt-2">
                   {registeredUsers.map(user => (
                       <span key={user} className="bg-gray-800 text-green-400 px-2 py-1 text-sm font-mono">{user}</span>
                   ))}
               </div>
           </div>
        )}
      </div>
    </div>
  );
};

export default LoginScreen;