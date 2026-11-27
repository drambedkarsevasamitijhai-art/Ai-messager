import React, { useState } from 'react';
import { StorageService } from '../service';
import { User, Phone, AtSign, Moon, Sun, LogOut, Edit2 } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileTabProps {
  currentUser: UserProfile;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onLogout: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ currentUser, darkMode, setDarkMode, onLogout }) => {
  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [status, setStatus] = useState(currentUser.status || '');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const updated = {
      ...currentUser,
      displayName: displayName.trim(),
      status: status.trim()
    };
    StorageService.saveUser(updated);
    StorageService.setCurrentUser(updated);
    setEditing(false);
    setSaving(false);
    alert('Profile updated successfully!');
    window.location.reload();
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      StorageService.setCurrentUser(null);
      onLogout();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-y-auto p-4 md:p-6">
      <div className="max-w-xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile & Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage your WhatsApp account details</p>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col items-center text-center">
            <img
              src={currentUser.avatar}
              alt={currentUser.displayName}
              className="w-24 h-24 rounded-full bg-slate-200 object-cover ring-4 ring-emerald-500/20 shadow-lg mb-3"
            />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{currentUser.displayName}</h2>
            <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">@{currentUser.username}</p>
          </div>

          {!editing ? (
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <Phone className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="text-xs text-slate-400">Mobile Number</p>
                    <p className="text-sm font-medium">{currentUser.mobile}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <AtSign className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="text-xs text-slate-400">Unique Username</p>
                    <p className="text-sm font-medium">@{currentUser.username}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <User className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="text-xs text-slate-400">About Status</p>
                    <p className="text-sm font-medium">{currentUser.status || 'Hey there! I am using My AI Assistant WhatsApp.'}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setEditing(true)}
                className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl shadow transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">About Status</label>
                <input
                  type="text"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="flex-1 py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-medium rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl shadow transition-colors"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Preferences</h3>
          
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
              {darkMode ? <Moon className="w-5 h-5 text-emerald-500" /> : <Sun className="w-5 h-5 text-amber-500" />}
              <span className="text-sm font-medium">Dark Mode Appearance</span>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${darkMode ? 'bg-emerald-600' : 'bg-slate-300'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-medium rounded-2xl shadow transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
