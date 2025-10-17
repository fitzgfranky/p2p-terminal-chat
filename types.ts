
export interface User {
  username: string;
}

export interface Message {
  id: number;
  text: string;
  sender: User;
  timestamp: string;
}
