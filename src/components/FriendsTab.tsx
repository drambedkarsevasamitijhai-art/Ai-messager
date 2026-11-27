import React, { useState, useEffect } from 'react';
import { StorageService } from '../service';
import { Search, UserPlus, ShieldBan, Flag, Check, X, MessageCircle } from 'lucide-react';
import { UserProfile, FriendRequest } from '../types';

interface FriendsTabProps {
  currentUser: UserProfile;
  onOpenChat: (chatId: string, recipient: UserProfile) => void;
}

export const FriendsTab: React.FC<FriendsTabProps> = ({ currentUser, onOpenChat }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<UserProfile | null>(null);
  const [searchError, setSearchError] = useState('');
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<(FriendRequest & { sender?: UserProfile })[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = () => {
    const allUsers = StorageService.getUsers();
    const reqs = StorageService.getFriendRequests();

    // Incoming requests
    const inc = reqs
      .filter(r => r.receiverId === currentUser.uid && r.status === 'pending')
      .map(r => ({
        ...r,
        sender: allUsers.find(u => u.uid === r.senderId)
      }));
    setIncomingRequests(inc);

    // Friends list
    const acceptedFriendIds = new Set<string>();
    reqs.forEach(r => {
      if (r.status === 'accepted') {
        if (r.senderId === currentUser.uid) acceptedFriendIds.add(r.receiverId);
        if (r.receiverId === currentUser.uid) acceptedFriendIds.add(r.senderId);
      }
    });

    const friendList = allUsers.filter(u => acceptedFriendIds.has(u.uid));
    setFriends(friendList);
  };

  useEffect(() => {
    loadData();
  }, [currentUser.uid]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    setSearchResult(null);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    setLoading(true);
    const allUsers = StorageService.getUsers();
    const found = allUsers.find(u => 
      u.mobile === q || 
      u.username === q.replace('@', '') || 
      u.displayName.toLowerCase().includes(q)
    );

    if (!found) {
      setSearchError('No user found matching "' + q + '". Try mobile number or @username.');
    } else if (found.uid === currentUser.uid) {
      setSearchError('This is your own account.');
    } else {
      setSearchResult(found);
    }
    setLoading(false);
  };

  const sendFriendRequest = (targetUser: UserProfile) => {
    const requestId = [currentUser.uid, targetUser.uid].sort().join('_');
    const reqs = StorageService.getFriendRequests();
    if (reqs.some(r => r.id === requestId)) {
      alert('Friend request already exists or already connected.');
      return;
    }

    StorageService.saveFriendRequest({
      id: requestId,
      senderId: currentUser.uid,
      receiverId: targetUser.uid,
      status: 'pending',
      createdAt: Date.now()
    });
    alert('Friend request sent to ' + targetUser.displayName + '!');
    loadData();
  };

  const acceptRequest = (req: FriendRequest) => {
    StorageService.saveFriendRequest({ ...req, status: 'accepted' });

    // Ensure 1-to-1 chat room exists
    const chatId = [currentUser.uid, req.senderId].sort().join('_');
    const chats = StorageService.getChats();
    if (!chats.some(c => c.id === chatId)) {
      StorageService.saveChat({
        id: chatId,
        isGroup: false,
        participants: [currentUser.uid, req.senderId],
        createdAt: Date.now()
      });
    }

    loadData();
    alert('Friend request accepted! Chat is now enabled.');
  };

  const rejectRequest = (req: FriendRequest) => {
    const reqs = StorageService.getFriendRequests().filter(r => r.id !== req.id);
    localStorage.setItem('wa_friend_requests', JSON.stringify(reqs));
    loadData();
  };

  const startChatWithFriend = (friend: UserProfile) => {
    const chatId = [currentUser.uid, friend.uid].sort().join('_');
    const chats = StorageService.getChats();
    if (!chats.some(c => c.id === chatId)) {
      StorageService.saveChat({
        id: chatId,
        isGroup: false,
        participants: [currentUser.uid, friend.uid],
        createdAt: Date.now()
      });
    }
    onOpenChat(chatId, friend);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-y-auto p-4 md:p-6">
      <div className="max-w-2xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Friends & Contacts</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Search users by mobile number or @username</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Search mobile (e.g. 1234567890) or @username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl shadow transition-colors"
          >
            Find
          </button>
        </form>

        {searchError && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200 rounded-xl text-sm">
            {searchError}
          </div>
        )}

        {searchResult && (
          <div className="bg-white dark:bg-slate-800 border border-emerald-500/30 rounded-2xl p-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={searchResult.avatar}
                alt={searchResult.displayName}
                className="w-12 h-12 rounded-full bg-slate-200 object-cover"
              />
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{searchResult.displayName}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">@{searchResult.username} · 📱 {searchResult.mobile}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 italic">{searchResult.status}</p>
              </div>
            </div>
            <button
              onClick={() => sendFriendRequest(searchResult)}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl shadow transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Friend</span>
            </button>
          </div>
        )}

        {incomingRequests.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Pending Friend Requests ({incomingRequests.length})
            </h2>
            <div className="space-y-2">
              {incomingRequests.map((req) => req.sender && (
                <div key={req.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={req.sender.avatar}
                      alt={req.sender.displayName}
                      className="w-10 h-10 rounded-full bg-slate-200 object-cover"
                    />
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{req.sender.displayName}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">@{req.sender.username}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => acceptRequest(req)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg shadow transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Accept</span>
                    </button>
                    <button
                      onClick={() => rejectRequest(req)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-medium rounded-lg transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Your Friends ({friends.length})
          </h2>
          {friends.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
              No friends added yet. Search by mobile number or username above to connect!
            </div>
          ) : (
            <div className="space-y-2">
              {friends.map((friend) => (
                <div key={friend.uid} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={friend.avatar}
                        alt={friend.displayName}
                        className="w-11 h-11 rounded-full bg-slate-200 object-cover"
                      />
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-800 rounded-full" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{friend.displayName}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">@{friend.username} · Online</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startChatWithFriend(friend)}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl shadow transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Chat</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
