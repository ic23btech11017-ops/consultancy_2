export type Channel = 'whatsapp' | 'email' | 'sms' | 'system';

export interface Message {
  id: string;
  text: string;
  sender: 'counselor' | 'student' | 'system' | 'auto-nudge';
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
  channel?: Channel;
  isActionableUpdate?: boolean;
  updateDetails?: {
    type: 'visa' | 'document' | 'application';
    title: string;
    institution?: string;
    actionDone?: boolean;
  };
}

export interface Conversation {
  id: string;
  studentId: string;
  studentName: string;
  channel: Channel;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  avatar: string;
  messages: Message[];
  status: 'active' | 'in-progress' | 'completed';
}

const CHAT_STORAGE_KEY = 'kalnetChatConversations';

const DEFAULT_CONVERSATIONS: Conversation[] = [
  {
    id: 'c1',
    studentId: 'STU001',
    studentName: 'Aarav Sharma',
    channel: 'whatsapp',
    lastMessage: 'I have uploaded my passport copy as requested.',
    lastMessageTime: '10:45 AM',
    unreadCount: 1,
    avatar: 'A',
    status: 'active',
    messages: [
      { id: 'm1', text: 'Hi Aarav, please upload your passport for the visa application.', sender: 'counselor', timestamp: 'Yesterday 4:00 PM', status: 'read', channel: 'whatsapp' },
      { id: 'm2', text: 'Sure, I will do it by tomorrow morning.', sender: 'student', timestamp: 'Yesterday 4:15 PM', channel: 'whatsapp' },
      { id: 'm3', text: 'I have uploaded my passport copy as requested.', sender: 'student', timestamp: '10:45 AM', channel: 'whatsapp' },
      {
        id: 'sys1',
        text: 'Visa Application Update from High Commission',
        sender: 'system',
        timestamp: '11:00 AM',
        channel: 'system',
        isActionableUpdate: true,
        updateDetails: {
          type: 'visa',
          title: 'Visa Application Approved',
          institution: 'UK Visas and Immigration',
          actionDone: false,
        },
      },
    ],
  },
  {
    id: 'c2',
    studentId: 'STU002',
    studentName: 'Priya Patel',
    channel: 'email',
    lastMessage: 'Auto-Nudge: Missing Semester 6 Marksheet for University of Toronto.',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    avatar: 'P',
    status: 'in-progress',
    messages: [
      { id: 'm4', text: 'Dear Priya,\nPlease find attached the first draft of your SOP.', sender: 'counselor', timestamp: 'Oct 12, 10:00 AM', status: 'read', channel: 'email' },
      { id: 'm5', text: 'Thanks. Regarding the SOP draft for University of Toronto, can we add my internship details?', sender: 'student', timestamp: 'Oct 13 2:30 PM', channel: 'email' },
      {
        id: 'sys2',
        text: 'Document Verification Required',
        sender: 'system',
        timestamp: 'Oct 14 5:00 PM',
        channel: 'system',
        isActionableUpdate: true,
        updateDetails: {
          type: 'document',
          title: 'Missing Semester 6 Marksheet',
          institution: 'University of Toronto',
          actionDone: true,
        },
      },
      {
        id: 'nudge1',
        text: "Hi Priya, we noticed you haven't uploaded your Semester 6 Marksheet for the University of Toronto application. Please upload it soon to avoid delays.",
        sender: 'auto-nudge',
        timestamp: 'Yesterday 9:00 AM',
        status: 'delivered',
        channel: 'whatsapp',
      },
    ],
  },
  {
    id: 'c3',
    studentId: 'STU003',
    studentName: 'Rahul Verma',
    channel: 'sms',
    lastMessage: 'Reminder: Your IELTS coaching fees are due on Oct 20.',
    lastMessageTime: 'Mon',
    unreadCount: 0,
    avatar: 'R',
    status: 'completed',
    messages: [
      { id: 'm6', text: 'Reminder: Your IELTS coaching fees are due on Oct 20.', sender: 'counselor', timestamp: 'Mon 11:30 AM', status: 'delivered', channel: 'sms' },
    ],
  },
];

export const getChatConversations = (): Conversation[] => {
  try {
    const stored = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!stored) return DEFAULT_CONVERSATIONS;
    const parsed = JSON.parse(stored) as Conversation[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CONVERSATIONS;
  } catch {
    return DEFAULT_CONVERSATIONS;
  }
};

export const saveChatConversations = (conversations: Conversation[]) => {
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(conversations));
};

export const appendMessageToConversation = (
  conversationId: string,
  message: Message,
  unreadDelta: number = 0,
): Conversation[] => {
  const conversations = getChatConversations();
  const updated = conversations.map((conv) => {
    if (conv.id !== conversationId) return conv;
    return {
      ...conv,
      lastMessage: message.text.substring(0, 40) + (message.text.length > 40 ? '...' : ''),
      lastMessageTime: message.timestamp,
      unreadCount: Math.max(0, conv.unreadCount + unreadDelta),
      messages: [...conv.messages, message],
    };
  });
  saveChatConversations(updated);
  return updated;
};
