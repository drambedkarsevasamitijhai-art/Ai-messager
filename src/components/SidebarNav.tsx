import React from 'react';
import { MessageSquare, Phone, Users, UserCheck, User, Sparkles } from 'lucide-react';

export type TabType = 'chats' | 'updates' | 'calls' | 'friends' | 'profile';

interface SidebarNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  unreadCount?: number;
  pendingRequestsCount?: number;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  setActiveTab,
  unreadCount = 0,
  pendingRequestsCount = 0,
}) => {
  const tabs = [
    { id: 'chats' as TabType, label: 'Chats', icon: MessageSquare, badge: unreadCount },
    { id: 'updates' as TabType, label: 'Updates', icon: Sparkles },
    { id: 'calls' as TabType, label: 'Calls', icon: Phone },
    { id: 'friends' as TabType, label: 'Friends', icon: Users, badge: pendingRequestsCount },
    { id: 'profile' as TabType, label: 'Profile', icon: User },
  ];

  return (
    <nav aria-label="Main Navigation" className="flex md:flex-col justify-around md:justify-start items-center md:w-20 bg-emerald-900 text-white py-3 md:py-6 shrink-0 border-t md:border-t-0 md:border-r border-emerald-800">
      <div className="hidden md:flex flex-col items-center mb-8">
        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-md">
          <BotIcon className="w-6 h-6 text-white" />
        </div>
        <span className="text-[10px] font-semibold mt-1 tracking-wider text-emerald-200">AI WHATSAPP</span>
      </div>

      <div className="flex md:flex-col w-full justify-around md:space-y-4 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2.5 rounded-xl transition-all ${
                isActive
                  ? 'bg-emerald-700/80 text-white shadow-inner font-semibold'
                  : 'text-emerald-200 hover:bg-emerald-800/50 hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon className="w-6 h-6" />
                {Boolean(tab.badge && tab.badge > 0) && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] md:text-xs">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

function BotIcon(props: any) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 8V4H8" />
      <rect width="16" height="12" x="4" y="8" rx="2" />
      <path d="M2 14h2" />
      <path d="M20 14h2" />
      <path d="M9 13v2" />
      <path d="M15 13v2" />
    </svg>
  );
}
