export interface UserProfile {
  uid: string;
  mobile: string;
  username: string;
  displayName: string;
  avatar?: string;
  status?: string;
  online?: boolean;
  lastSeen?: number;
  createdAt: number;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: number;
  sender?: UserProfile;
  receiver?: UserProfile;
}

export interface ChatRoom {
  id: string;
  isGroup: boolean;
  groupName?: string;
  groupAdminId?: string;
  participants: string[];
  participantDetails?: { [uid: string]: UserProfile };
  lastMessage?: string;
  lastMessageTime?: number;
  createdAt: number;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text?: string;
  mediaUrl?: string;
  mediaType?: 'text' | 'image' | 'video' | 'document' | 'audio';
  status?: 'sent' | 'delivered' | 'seen';
  createdAt: number;
}

export interface StatusUpdate {
  id: string;
  userId: string;
  text?: string;
  mediaUrl?: string;
  createdAt: number;
  user?: UserProfile;
}

export interface BlockReport {
  id: string;
  userId: string;
  targetUserId: string;
  type: 'block' | 'report';
  reason?: string;
  createdAt: number;
}

export interface CallSession {
  id: string;
  callerId: string;
  callerName: string;
  callerAvatar?: string;
  receiverId: string;
  type: 'voice' | 'video';
  status: 'ringing' | 'connected' | 'ended' | 'rejected';
  createdAt: number;
}
