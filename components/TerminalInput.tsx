
import React, { useState } from 'react';
import { User } from '../types';

interface TerminalInputProps {
  user: User;
  onSend: (text: string) => void;
}

const TerminalInput: React.FC<TerminalInputProps> = ({ user, onSend }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSend(text);
    setText('');
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex items-center bg-gray-900 border-t-2 border-green-700 p-2">
        <span className="text-yellow-400">{`[${user.username}@localnet ~]$`}</span>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-grow bg-transparent text-green-400 ml-2 focus:outline-none"
          autoFocus
          autoComplete="off"
        />
        <span className="bg-green-400 w-2 h-5 cursor-blink"></span>
      </div>
    </form>
  );
};

export default TerminalInput;
