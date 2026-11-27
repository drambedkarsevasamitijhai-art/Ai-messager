import React from 'react';
import { Phone, Video, PhoneIncoming, PhoneOutgoing, PhoneMissed } from 'lucide-react';
import { UserProfile } from '../types';

interface CallsTabProps {
  currentUser: UserProfile;
  friends: UserProfile[];
  onStartCall: (type: 'voice' | 'video', recipient: UserProfile) => void;
}

export const CallsTab: React.FC<CallsTabProps> = ({ currentUser, friends, onStartCall }) => {
  // Call history (stored locally or simulated)
  const callLogs = [
    { id: '1', name: 'Ganesh AI Assistant', type: 'video' as const, direction: 'incoming' as const, time: 'Today, 10:45 AM', missed: false },
    { id: '2', name: 'Priya Sharma', type: 'voice' as const, direction: 'outgoing' as const, time: 'Yesterday, 4:20 PM', missed: false },
    { id: '3', name: 'Rahul Verma', type: 'video' as const, direction: 'incoming' as const, time: 'Nov 24, 2:10 PM', missed: true },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-y-auto p-4 md:p-6">
      <div className="max-w-2xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Calls History</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Voice and video call logs</p>
        </div>

        {/* Start a new call section */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Start New Call with Friends</h2>
          {friends.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center text-slate-400 text-sm">
              No friends available to call. Add friends in the Friends tab first!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {friends.map((friend) => (
                <div key={friend.uid} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={friend.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.username}`}
                      alt={friend.displayName}
                      className="w-10 h-10 rounded-full bg-slate-200 object-cover"
                    />
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{friend.displayName}</h4>
                      <p className="text-xs text-slate-400">@{friend.username}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onStartCall('voice', friend)}
                      className="p-2.5 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-950 dark:hover:bg-emerald-900 text-emerald-600 dark:text-emerald-300 rounded-xl transition-colors"
                      title="Voice Call"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onStartCall('video', friend)}
                      className="p-2.5 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-950 dark:hover:bg-emerald-900 text-emerald-600 dark:text-emerald-300 rounded-xl transition-colors"
                      title="Video Call"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent call logs */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Recent Calls</h2>
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl divide-y divide-slate-100 dark:divide-slate-700 shadow-sm overflow-hidden">
            {callLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300">
                    {log.missed ? (
                      <PhoneMissed className="w-5 h-5 text-red-500" />
                    ) : log.direction === 'incoming' ? (
                      <PhoneIncoming className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <PhoneOutgoing className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{log.name}</h4>
                    <p className="text-xs text-slate-400">{log.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {log.type === 'video' ? (
                    <Video className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Phone className="w-5 h-5 text-emerald-600" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
