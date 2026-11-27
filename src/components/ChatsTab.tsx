import React, { useState, useEffect } from 'react';
import { StorageService } from '../service';
import { Search, Plus, Users, Bot } from 'lucide-react';
import { UserProfile, ChatRoom } from '../types';

interface ChatsTabProps {
  currentUser: UserProfile;
  onOpenChat: (chatId: string, recipient?: UserProfile, isAi?: boolean) => void;
}

export const ChatsTab: React.FC<ChatsTabProps> = ({ currentUser, onOpenChat }) => {
  const [chats, setChats] = useState<ChatRoom[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedGroupMembers, setSelectedGroupMembers] = useState<string[]>([]);

  const loadChats = () => {
    const allChats = StorageService.getChats();
    // Filter chats where user is participant
    const userChats = allChats.filter(c => c.participants.includes(currentUser.uid));
    
    // Enrich with participant details
    const allUsers = StorageService.getUsers();
    const enriched = userChats.map(c => {
      const participantDetails: { [uid: string]: UserProfile } = {};
      c.participants.forEach(pid => {
        const u = allUsers.find(x => x.uid === pid);
        if (u) participantDetails[pid] = u;
      });
      return { ...c, participantDetails };
    });

    enriched.sort((a, b) => (b.lastMessageTime || b.createdAt) - (a.lastMessageTime || a.createdAt));
    setChats(enriched);

    // Friends for group creation
    const reqs = StorageService.getFriendRequests();
    const friendIds = new Set<string>();
    reqs.forEach(r => {
      if (r.status === 'accepted') {
        if (r.senderId === currentUser.uid) friendIds.add(r.receiverId);
        if (r.receiverId === currentUser.uid) friendIds.add(r.senderId);
      }
    });
    setFriends(allUsers.filter(u => friendIds.has(u.uid)));
  };

  useEffect(() => {
    loadChats();
  }, [currentUser.uid]);

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || selectedGroupMembers.length === 0) {
      alert('Please enter group name and select at least one friend.');
      return;
    }

    const chatId = `group_${Date.now()}`;
    const participants = [currentUser.uid, ...selectedGroupMembers];
    const newChat: ChatRoom = {
      id: chatId,
      isGroup: true,
      groupName: groupName.trim(),
      groupAdminId: currentUser.uid,
      participants,
      createdAt: Date.now(),
      lastMessage: 'Group created',
      lastMessageTime: Date.now()
    };

    StorageService.saveChat(newChat);
    setShowNewGroupModal(false);
    setGroupName('');
    setSelectedGroupMembers([]);
    loadChats();
  };

  const openAiChat = () => {
    onOpenChat('ai_assistant_chat', undefined, true);
  };

  const filteredChats = chats.filter(c => {
    if (c.isGroup) {
      return c.groupName?.toLowerCase().includes(searchQuery.toLowerCase());
    } else {
      const otherUid = c.participants.find(p => p !== currentUser.uid);
      const otherUser = c.participantDetails?.[otherUid || ''];
      return otherUser?.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
             otherUser?.username.toLowerCase().includes(searchQuery.toLowerCase());
    }
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Chats</h1>
        <button
          onClick={() => setShowNewGroupModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl shadow transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Group</span>
        </button>
      </div>

      <div className="p-3 bg-slate-50/50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search or start new chat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
        <div
          onClick={openAiChat}
          className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors bg-emerald-50/40 dark:bg-emerald-950/20 border-l-4 border-emerald-600"
        >
          <div className="relative">
            <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow">
              <Bot className="w-6 h-6" />
            </div>
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-white text-sm truncate">My AI Assistant (Gemini)</h3>
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-medium">AI Bot</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">Chat with Gemini AI for instant answers & help</p>
          </div>
        </div>

        {filteredChats.map((chat) => {
          if (chat.isGroup) {
            return (
              <div
                key={chat.id}
                onClick={() => onOpenChat(chat.id)}
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
              >
                <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-200 shadow">
                  <Users className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm truncate">{chat.groupName}</h3>
                    <span className="text-[11px] text-slate-400">
                      {chat.lastMessageTime ? new Date(chat.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{chat.lastMessage || 'Group chat'}</p>
                </div>
              </div>
            );
          } else {
            const otherUid = chat.participants.find(p => p !== currentUser.uid);
            const otherUser = chat.participantDetails?.[otherUid || ''];
            if (!otherUser) return null;

            return (
              <div
                key={chat.id}
                onClick={() => onOpenChat(chat.id, otherUser)}
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
              >
                <div className="relative">
                  <img
                    src={otherUser.avatar}
                    alt={otherUser.displayName}
                    className="w-12 h-12 rounded-full bg-slate-200 object-cover"
                  />
                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm truncate">{otherUser.displayName}</h3>
                    <span className="text-[11px] text-slate-400">
                      {chat.lastMessageTime ? new Date(chat.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{chat.lastMessage || 'Tap to chat'}</p>
                </div>
              </div>
            );
          }
        })}
      </div>

      {showNewGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Create New Group Chat</h2>
            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Group Name</label>
                <input
                  type="text"
                  required
                  placeholder="Family & Friends..."
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Select Friends ({selectedGroupMembers.length} selected)</label>
                <div className="max-h-48 overflow-y-auto space-y-1 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                  {friends.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No friends available. Add friends first.</p>
                  ) : (
                    friends.map((friend) => (
                      <label key={friend.uid} className="flex items-center gap-3 p-2 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedGroupMembers.includes(friend.uid)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedGroupMembers([...selectedGroupMembers, friend.uid]);
                            } else {
                              setSelectedGroupMembers(selectedGroupMembers.filter(id => id !== friend.uid));
                            }
                          }}
                          className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                        />
                        <img
                          src={friend.avatar}
                          alt={friend.displayName}
                          className="w-8 h-8 rounded-full bg-slate-200 object-cover"
                        />
                        <span className="text-sm font-medium text-slate-900 dark:text-white">{friend.displayName}</span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewGroupModal(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl shadow transition-colors"
                >
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
