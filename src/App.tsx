
import {
  Component,
  useState,
  useEffect,
  type ReactNode,
  type ErrorInfo
} from 'react';
import { StorageService } from './service';
import { UserProfile } from './types';
import { AuthModal } from './components/AuthModal';
import { StorageService } from './service';
import { UserProfile } from './types';
import { AuthModal } from './components/AuthModal';
import { SidebarNav, TabType } from './components/SidebarNav';
import { ChatsTab } from './components/ChatsTab';
import { FriendsTab } from './components/FriendsTab';
import { UpdatesTab } from './components/UpdatesTab';
import { CallsTab } from './components/CallsTab';
import { ProfileTab } from './components/ProfileTab';
import { ChatRoom } from './components/ChatRoom';
import { CallModal } from './components/CallModal';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-white p-6 text-center">
          <h2 className="text-xl font-bold mb-2">Something went wrong.</h2>
          <p className="text-sm text-slate-400 mb-4">{this.state.error?.message || 'Unknown error'}</p>
          <button
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium"
          >
            Reset App Data & Reload
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function MainApp() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    try {
      return StorageService.getCurrentUser();
    } catch (e) {
      console.error(e);
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState<TabType>('chats');
  const [activeChat, setActiveChat] = useState<{ chatId: string; recipient?: UserProfile; isAi?: boolean } | null>(null);
  const [activeCall, setActiveCall] = useState<{ type: 'voice' | 'video'; recipient: UserProfile } | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  if (!userProfile) {
    return <AuthModal onSuccess={() => setUserProfile(StorageService.getCurrentUser())} />;
  }

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen overflow-hidden bg-slate-100 dark:bg-slate-950 font-sans">
      <SidebarNav
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setActiveChat(null);
        }}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {activeChat ? (
          <ChatRoom
            currentUser={userProfile}
            chatId={activeChat.chatId}
            recipient={activeChat.recipient}
            isAi={activeChat.isAi}
            onBack={() => setActiveChat(null)}
            onStartCall={(type, recipient) => setActiveCall({ type, recipient })}
          />
        ) : (
          <>
            {activeTab === 'chats' && (
              <ChatsTab
                currentUser={userProfile}
                onOpenChat={(chatId, recipient, isAi) => setActiveChat({ chatId, recipient, isAi })}
              />
            )}
            {activeTab === 'updates' && <UpdatesTab currentUser={userProfile} />}
            {activeTab === 'calls' && (
              <CallsTab
                currentUser={userProfile}
                friends={[]}
                onStartCall={(type, recipient) => setActiveCall({ type, recipient })}
              />
            )}
            {activeTab === 'friends' && (
              <FriendsTab
                currentUser={userProfile}
                onOpenChat={(chatId, recipient) => {
                  setActiveTab('chats');
                  setActiveChat({ chatId, recipient });
                }}
              />
            )}
            {activeTab === 'profile' && (
              <ProfileTab
                currentUser={userProfile}
                darkMode={darkMode}
                setDarkMode={setDarkMode}
                onLogout={() => setUserProfile(null)}
              />
            )}
          </>
        )}
      </main>

      {activeCall && (
        <CallModal
          type={activeCall.type}
          recipient={activeCall.recipient}
          onEndCall={() => setActiveCall(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
