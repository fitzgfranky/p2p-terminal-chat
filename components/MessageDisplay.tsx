
import React from 'react';
import { Message, User } from '../types';

interface MessageDisplayProps {
  message: Message;
  currentUser: User;
}

const MessageDisplay: React.FC<MessageDisplayProps> = ({ message, currentUser }) => {
  const { text, sender, timestamp } = message;
  const isCurrentUser = sender.username === currentUser.username;
  const isSystemMessage = sender.username === 'SYSTEM';

  if (isSystemMessage) {
    return (
      <div className="my-1 text-yellow-400">
        <p>
          <span className="text-gray-500">[{timestamp}] </span>
          <span>-- {text} --</span>
        </p>
      </div>
    );
  }
  
  return (
    <div className={`my-1 ${isCurrentUser ? 'text-cyan-400' : 'text-green-400'}`}>
        <p>
            <span className="text-gray-500">[{timestamp}] </span>
            <span>&lt;{sender.username}&gt; </span>
            <span>{text}</span>
        </p>
    </div>
  );
};

export default MessageDisplay;
