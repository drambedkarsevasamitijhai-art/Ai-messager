import React, { useState, useEffect } from 'react';
import { StorageService } from '../service';
import { Plus, Image as ImageIcon } from 'lucide-react';
import { UserProfile, StatusUpdate } from '../types';

interface UpdatesTabProps {
  currentUser: UserProfile;
}

export const UpdatesTab: React.FC<UpdatesTabProps> = ({ currentUser }) => {
  const [statuses, setStatuses] = useState<(StatusUpdate & { user?: UserProfile })[]>([]);
  const [text, setText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [showPostModal, setShowPostModal] = useState(false);

  const loadStatuses = () => {
    const rawStatuses = StorageService.getStatuses();
    const allUsers = StorageService.getUsers();
    const list = rawStatuses.map(st => ({
      ...st,
      user: allUsers.find(u => u.uid === st.userId)
    }));
    setStatuses(list);
  };

  useEffect(() => {
    loadStatuses();
  }, []);

  const postStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !mediaUrl) return;

    const newStatus: StatusUpdate = {
      id: `status_${Date.now()}`,
      userId: currentUser.uid,
      text: text.trim(),
      mediaUrl,
      createdAt: Date.now()
    };

    StorageService.saveStatus(newStatus);
    setText('');
    setMediaUrl('');
    setShowPostModal(false);
    loadStatuses();
    alert('Status posted successfully!');
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setMediaUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-y-auto p-4 md:p-6">
      <div className="max-w-2xl mx-auto w-full space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Updates & Status</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Share moments that disappear in 24 hours</p>
          </div>
          <button
            onClick={() => setShowPostModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl shadow transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Status</span>
          </button>
        </div>

        <div className="space-y-4">
          {statuses.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 text-center text-slate-400 text-sm">
              No recent status updates. Be the first to post one!
            </div>
          ) : (
            statuses.map((st) => st.user && (
              <div key={st.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={st.user.avatar}
                    alt={st.user.displayName}
                    className="w-11 h-11 rounded-full ring-2 ring-emerald-500 object-cover"
                  />
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm">{st.user.displayName}</h3>
                    <p className="text-xs text-slate-400">{new Date(st.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>

                {st.mediaUrl && (
                  <img src={st.mediaUrl} alt="status media" className="rounded-xl w-full max-h-96 object-cover" />
                )}

                {st.text && (
                  <p className="text-slate-800 dark:text-slate-200 text-sm">{st.text}</p>
                )}
              </div>
            ))
          )}
        </div>

        {showPostModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Post Status Update</h2>
              <form onSubmit={postStatus} className="space-y-4">
                <div>
                  <textarea
                    rows={3}
                    placeholder="What's on your mind?"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Attach Photo / Media</label>
                  <label className="flex items-center justify-center gap-2 p-3 bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl cursor-pointer hover:border-emerald-500 transition-colors text-slate-600 dark:text-slate-300 text-xs">
                    <ImageIcon className="w-5 h-5 text-emerald-600" />
                    <span>{mediaUrl ? 'Media Attached (Click to change)' : 'Upload Image'}</span>
                    <input type="file" accept="image/*" onChange={handleMediaUpload} className="hidden" />
                  </label>
                </div>

                {mediaUrl && (
                  <img src={mediaUrl} alt="preview" className="rounded-xl h-32 w-full object-cover" />
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPostModal(false)}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl shadow transition-colors"
                  >
                    Post Status
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
