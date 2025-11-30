export interface Message {
  tmp_id?: string;
  msgid: string | number | undefined;
  id: string;
  content: string | {
    text?: {
      content: string
    }
  };
  sender: string;
  receiver: string;
  timestamp: number;
  type: 'TEXT' | 'IMAGE' | 'FILE' | 'text' | 'image' | 'file';
  isSelf: boolean;
  status?: 'sending' | 'sent' | 'failed' | string;
  avatar?: string;
  sender_info?: { name: string; avatar: string };
  receiver_info?: { name: string; avatar: string };
}

export interface MessageGroup {
  date: string;
  messages: Message[];
} 