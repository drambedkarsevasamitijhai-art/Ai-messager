import React, { useState, useEffect, useRef } from 'react';
import { StorageService } from '../service';
import { ArrowLeft, Send, Image, Video, FileText, Mic, Phone, Video as VideoIcon, CheckCheck, Bot, Paperclip, Square } from 'lucide-react';
import { UserProfile, Message } from '../types';

interface ChatRoomProps {
  currentUser: UserProfile;
  chatId: string;
  recipient?: UserProfile;
  isAi?: boolean;
  onBack: () => void;
  onStartCall: (type: 'voice' | 'video', recipient: UserProfile) => void;
}

export const ChatRoom: React.FC<ChatRoomProps> = ({
  currentUser,
  chatId,
  recipient,
  isAi = false,
  onBack,
  onStartCall,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAi) {
      setMessages([
        {
          id: 'ai_welcome',
          chatId: 'ai_assistant_chat',
          senderId: 'ai_assistant',
          text: 'Hello! I am your My AI Assistant. How can I help you today?',
          createdAt: Date.now(),
          status: 'seen'
        }
      ]);
      return;
    }

    const msgs = StorageService.getMessages(chatId);
    setMessages(msgs);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [chatId, isAi]);

  const sendMessage = async (text: string, mediaUrl?: string, mediaType: Message['mediaType'] = 'text') => {
    if (!text.trim() && !mediaUrl) return;

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      chatId,
      senderId: currentUser.uid,
      text: text.trim(),
      mediaUrl,
      mediaType,
      status: 'sent',
      createdAt: Date.now()
    };

    if (isAi) {
      setMessages(prev => [...prev, newMsg]);
      setInputText('');

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text })
        });
        const data = await res.json();
        const aiText = data.text || 'I am here to help!';

        const aiMsg: Message = {
          id: `ai_${Date.now()}`,
          chatId: 'ai_assistant_chat',
          senderId: 'ai_assistant',
          text: aiText,
          createdAt: Date.now(),
          status: 'seen'
        };
        setMessages(prev => [...prev, aiMsg]);
      } catch (err) {
        console.error(err);
        const errMsg: Message = {
          id: `ai_err_${Date.now()}`,
          chatId: 'ai_assistant_chat',
          senderId: 'ai_assistant',
          text: 'Sorry, I encountered an error processing your request.',
          createdAt: Date.now(),
          status: 'seen'
        };
        setMessages(prev => [...prev, errMsg]);
      }
      return;
    }

    StorageService.saveMessage(chatId, newMsg);
    setMessages(StorageService.getMessages(chatId));
    setInputText('');
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video' | 'document') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64String = reader.result as string;
      await sendMessage(file.name, base64String, type);
    };
    reader.readAsDataURL(file);
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = async () => {
          const base64Audio = reader.result as string;
          await sendMessage('Voice message', base64Audio, 'audio');
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      console.error(err);
      alert('Microphone access denied or unavailable.');
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#efeae2] dark:bg-slate-950 overflow-hidden relative">
      <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between shadow-md z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1 hover:bg-slate-800 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="relative">
            {isAi ? (
              <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center text-white">
                <Bot className="w-6 h-6" />
              </div>
            ) : (
              <img
                src={recipient?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                alt={recipient?.displayName}
                className="w-10 h-10 rounded-full bg-slate-700 object-cover"
              />
            )}
            {!isAi && <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full" />}
          </div>
          <div>
            <h2 className="font-semibold text-sm leading-tight">{isAi ? 'My AI Assistant (Gemini)' : recipient?.displayName}</h2>
            <p className="text-[11px] text-slate-400">Online</p>
          </div>
        </div>

        {!isAi && recipient && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onStartCall('voice', recipient)}
              className="p-2.5 hover:bg-slate-800 rounded-full text-emerald-400 transition-colors"
              title="Voice Call"
            >
              <Phone className="w-5 h-5" />
            </button>
            <button
              onClick={() => onStartCall('video', recipient)}
              className="p-2.5 hover:bg-slate-800 rounded-full text-emerald-400 transition-colors"
              title="Video Call"
            >
              <VideoIcon className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[radial-gradient(#e5ddd5_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
        {messages.map((msg) => {
          const isMe = msg.senderId === currentUser.uid;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] md:max-w-md rounded-2xl px-4 py-2.5 shadow-sm text-sm relative ${
                  isMe
                    ? 'bg-[#d9fdd3] dark:bg-emerald-900 text-slate-900 dark:text-emerald-50 rounded-br-none'
                    : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-bl-none border border-slate-200/50 dark:border-slate-800'
                }`}
              >
                {msg.mediaType === 'image' && msg.mediaUrl && (
                  <img src={msg.mediaUrl} alt="shared image" className="rounded-xl max-h-64 object-cover mb-2 w-full" />
                )}
                {msg.mediaType === 'video' && msg.mediaUrl && (
                  <video src={msg.mediaUrl} controls className="rounded-xl max-h-64 mb-2 w-full" />
                )}
                {msg.mediaType === 'audio' && msg.mediaUrl && (
                  <audio src={msg.mediaUrl} controls className="mb-2 w-full h-10" />
                )}
                {msg.mediaType === 'document' && msg.mediaUrl && (
                  <a href={msg.mediaUrl} download={msg.text} className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-800 rounded-xl mb-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 underline">
                    <FileText className="w-4 h-4" />
                    <span>{msg.text}</span>
                  </a>
                )}
                {msg.text && msg.mediaType !== 'document' && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}

                <div className={`flex items-center gap-1 justify-end mt-1 text-[10px] ${isMe ? 'text-emerald-800/70 dark:text-emerald-200/70' : 'text-slate-400'}`}>
                  <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  {isMe && <CheckCheck className="w-3.5 h-3.5 text-blue-500" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
        <div className="flex items-center gap-1">
          <label className="p-2.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full cursor-pointer transition-colors" title="Send Image">
            <Image className="w-5 h-5" />
            <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'image')} className="hidden" />
          </label>
          <label className="p-2.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full cursor-pointer transition-colors" title="Send Video">
            <Video className="w-5 h-5" />
            <input type="file" accept="video/*" onChange={(e) => handleFileUpload(e, 'video')} className="hidden" />
          </label>
          <label className="p-2.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full cursor-pointer transition-colors" title="Send Document">
            <Paperclip className="w-5 h-5" />
            <input type="file" accept=".pdf,.doc,.docx,.txt,.xls,.xlsx" onChange={(e) => handleFileUpload(e, 'document')} className="hidden" />
          </label>
        </div>

        <input
          type="text"
          placeholder="Type a message..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage(inputText)}
          className="flex-1 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
        />

        {recording ? (
          <button
            onClick={stopVoiceRecording}
            className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full shadow transition-colors animate-pulse flex items-center justify-center"
            title="Stop Recording"
          >
            <Square className="w-5 h-5" />
          </button>
        ) : inputText.trim() ? (
          <button
            onClick={() => sendMessage(inputText)}
            className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow transition-colors flex items-center justify-center"
            title="Send"
          >
            <Send className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={startVoiceRecording}
            className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow transition-colors flex items-center justify-center"
            title="Record Voice Message"
          >
            <Mic className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};
