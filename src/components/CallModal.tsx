import React, { useState, useEffect, useRef } from 'react';
import { Phone, Video, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react';
import { UserProfile } from '../types';

interface CallModalProps {
  type: 'voice' | 'video';
  recipient: UserProfile;
  onEndCall: () => void;
}

export const CallModal: React.FC<CallModalProps> = ({ type, recipient, onEndCall }) => {
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    // Get media stream if video call
    if (type === 'video') {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          streamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error('Error accessing media devices for call:', err);
        });
    }

    return () => {
      clearInterval(timer);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [type]);

  const toggleMute = () => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach(t => t.enabled = muted);
    }
    setMuted(!muted);
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach(t => t.enabled = videoOff);
    }
    setVideoOff(!videoOff);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4 text-white">
      <div className="flex flex-col items-center justify-between h-full max-w-4xl w-full py-8">
        {/* Header */}
        <div className="text-center space-y-1">
          <h2 className="text-xl font-bold">{recipient.displayName}</h2>
          <p className="text-sm text-emerald-400 font-medium">
            {type === 'video' ? 'Video Call' : 'Voice Call'} · {formatTime(callDuration)}
          </p>
        </div>

        {/* Video / Avatar screen */}
        <div className="relative flex-1 flex items-center justify-center w-full my-4">
          {type === 'video' ? (
            <div className="relative w-full max-w-2xl h-[450px] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex items-center justify-center">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${videoOff ? 'hidden' : ''}`}
              />
              {videoOff && (
                <div className="flex flex-col items-center">
                  <img
                    src={recipient.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${recipient.username}`}
                    alt={recipient.displayName}
                    className="w-28 h-28 rounded-full bg-slate-800 object-cover ring-4 ring-emerald-500 mb-3"
                  />
                  <p className="text-sm text-slate-400">Camera is off</p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <img
                src={recipient.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${recipient.username}`}
                alt={recipient.displayName}
                className="w-36 h-36 rounded-full bg-slate-800 object-cover ring-4 ring-emerald-500 shadow-2xl mb-4 animate-pulse"
              />
              <h3 className="text-2xl font-bold">{recipient.displayName}</h3>
              <p className="text-slate-400 text-sm mt-1">Connected...</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6 bg-slate-900/80 px-8 py-4 rounded-full border border-slate-800 shadow-xl">
          <button
            onClick={toggleMute}
            className={`p-4 rounded-full transition-colors ${muted ? 'bg-red-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'}`}
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {type === 'video' && (
            <button
              onClick={toggleVideo}
              className={`p-4 rounded-full transition-colors ${videoOff ? 'bg-red-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'}`}
              title={videoOff ? 'Turn Video On' : 'Turn Video Off'}
            >
              {videoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
            </button>
          )}

          <button
            onClick={onEndCall}
            className="p-4 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg transition-colors"
            title="End Call"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
