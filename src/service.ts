import { UserProfile, FriendRequest, ChatRoom, Message, StatusUpdate } from './types';

const DEMO_USER: UserProfile = {
  uid: 'demo_user_123',
  mobile: '1234567890',
  username: 'ganesh123',
  displayName: 'Ganesh Kumar',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ganesh123',
  status: 'Hey there! I am using My AI Assistant WhatsApp.',
  online: true,
  lastSeen: Date.now(),
  createdAt: Date.now()
};

export const StorageService = {
  getCurrentUser(): UserProfile | null {
    const raw = localStorage.getItem('wa_current_user');
    if (!raw) {
      localStorage.setItem('wa_current_user', JSON.stringify(DEMO_USER));
      return DEMO_USER;
    }
    return JSON.parse(raw);
  },

  setCurrentUser(user: UserProfile | null) {
    if (user) {
      localStorage.setItem('wa_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('wa_current_user');
    }
  },

  getUsers(): UserProfile[] {
    const raw = localStorage.getItem('wa_users');
    let users: UserProfile[] = raw ? JSON.parse(raw) : [DEMO_USER];
    if (!users.some(u => u.mobile === '1234567890')) {
      users.push(DEMO_USER);
    }
    return users;
  },

  saveUser(user: UserProfile & { password?: string }) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.uid === user.uid);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...user };
    } else {
      users.push(user);
    }
    localStorage.setItem('wa_users', JSON.stringify(users));
  },

  getPasswords(): { [uid: string]: string } {
    const raw = localStorage.getItem('wa_passwords');
    return raw ? JSON.parse(raw) : { 'demo_user_123': '12345' };
  },

  savePassword(uid: string, pass: string) {
    const pws = this.getPasswords();
    pws[uid] = pass;
    localStorage.setItem('wa_passwords', JSON.stringify(pws));
  },

  checkPassword(uid: string, pass: string): boolean {
    const pws = this.getPasswords();
    return pws[uid] === pass;
  },

  getFriendRequests(): FriendRequest[] {
    const raw = localStorage.getItem('wa_friend_requests');
    return raw ? JSON.parse(raw) : [];
  },

  saveFriendRequest(req: FriendRequest) {
    const reqs = this.getFriendRequests();
    const existingIdx = reqs.findIndex(r => r.id === req.id);
    if (existingIdx >= 0) {
      reqs[existingIdx] = req;
    } else {
      reqs.push(req);
    }
    localStorage.setItem('wa_friend_requests', JSON.stringify(reqs));
  },

  getChats(): ChatRoom[] {
    const raw = localStorage.getItem('wa_chats');
    return raw ? JSON.parse(raw) : [];
  },

  saveChat(chat: ChatRoom) {
    const chats = this.getChats();
    const idx = chats.findIndex(c => c.id === chat.id);
    if (idx >= 0) {
      chats[idx] = chat;
    } else {
      chats.push(chat);
    }
    localStorage.setItem('wa_chats', JSON.stringify(chats));
  },

  getMessages(chatId: string): Message[] {
    const raw = localStorage.getItem(`wa_messages_${chatId}`);
    return raw ? JSON.parse(raw) : [];
  },

  saveMessage(chatId: string, msg: Message) {
    const msgs = this.getMessages(chatId);
    msgs.push(msg);
    localStorage.setItem(`wa_messages_${chatId}`, JSON.stringify(msgs));

    // Update chat last message
    const chats = this.getChats();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      chat.lastMessage = msg.mediaType === 'text' ? msg.text : `[${msg.mediaType}]`;
      chat.lastMessageTime = msg.createdAt;
      this.saveChat(chat);
    }
  },

  getStatuses(): StatusUpdate[] {
    const raw = localStorage.getItem('wa_statuses');
    const now = Date.now();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    let statuses: StatusUpdate[] = raw ? JSON.parse(raw) : [];
    statuses = statuses.filter(s => now - s.createdAt < twentyFourHours);
    return statuses;
  },

  saveStatus(st: StatusUpdate) {
    const statuses = this.getStatuses();
    statuses.unshift(st);
    localStorage.setItem('wa_statuses', JSON.stringify(statuses));
  }
};
