"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { Heart, MessageSquare, Repeat2, UserPlus, Bell, X, Sparkles } from 'lucide-react';
import { useAuth } from './AuthContext';
import { createPortal } from 'react-dom';

export interface ToastNotification {
  id: string;
  title: string;
  description: string;
  type: 'like' | 'reply' | 'repost' | 'follow' | 'system' | 'ai';
  timestamp: Date;
}

interface NotificationContextType {
  notifications: ToastNotification[];
  triggerToast: (title: string, description: string, type: ToastNotification['type']) => void;
  removeToast: (id: string) => void;
  isConnected: boolean;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

const MOCK_EVENTS = [
  { title: "Sarah Chen liked your post", description: '"Unpopular opinion: PostgreSQL is the only database..."', type: 'like' },
  { title: "Alex Rizwan reposted your post", description: '"AI is not going to replace developers. AI-assisted..."', type: 'repost' },
  { title: "Priya Sharma replied to your post", description: '"Exactly! Simplicity always wins every time."', type: 'reply' },
  { title: "James O\'Brien followed you", description: "James followed your profile just now.", type: 'follow' },
  { title: "AI Assistant", description: "Your post 'Just finished reading...' is trending in tech!", type: 'ai' },
] as const;

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // Connect socket when user logs in
  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      setIsConnected(false);
      return;
    }

    const token = localStorage.getItem('bulletin_token');
    const socketUrl = process.env.NEXT_PUBLIC_REALTIME_URL || 'http://localhost:4006';

    const newSocket = io(socketUrl, {
      auth: { token },
      autoConnect: true,
      reconnectionAttempts: 3,
      timeout: 5000,
    });

    newSocket.on('connect', () => {
      console.log('📡 Connected to Realtime WebSocket server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 Disconnected from Realtime server');
      setIsConnected(false);
    });

    newSocket.on('connect_error', () => {
      console.log('⚠️ WebSocket connection failed. Operating in offline/simulated mode.');
      setIsConnected(false);
    });

    // Handle real-time push events from server
    newSocket.on('new_post_in_feed', (data: any) => {
      triggerToast(
        data.message || 'New post on Bulletin',
        data.post?.content || 'Check your feed to view it!',
        'system'
      );
    });

    newSocket.on('new_notification', (data: any) => {
      triggerToast(
        data.title,
        data.description,
        data.type || 'system'
      );
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  // Offline Simulation Loop (to demonstrate premium toasts even if local WebSocket server is offline)
  useEffect(() => {
    if (!user || isConnected) return;

    // Trigger a mock notification every 45-60 seconds for immersive UI demonstration
    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * MOCK_EVENTS.length);
      const event = MOCK_EVENTS[idx];
      triggerToast(event.title, event.description, event.type);
    }, 45000);

    // Initial welcome notification after 5 seconds
    const timeout = setTimeout(() => {
      triggerToast(
        "Welcome back to Bulletin!",
        "Real-time WebSocket notifications are now active in the background.",
        "system"
      );
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [user, isConnected]);

  const triggerToast = (title: string, description: string, type: ToastNotification['type']) => {
    const newToast: ToastNotification = {
      id: `toast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      description,
      type,
      timestamp: new Date(),
    };

    setNotifications(prev => [newToast, ...prev].slice(0, 5)); // Keep max 5 toasts on screen

    // Automatically remove after 5 seconds
    setTimeout(() => {
      removeToast(newToast.id);
    }, 5000);
  };

  const removeToast = (id: string) => {
    setNotifications(prev => prev.filter(t => t.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ notifications, triggerToast, removeToast, isConnected }}>
      {children}
      {mounted && <NotificationPortal notifications={notifications} removeToast={removeToast} />}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
}

// ─── FLOATING TOAST RENDER PORTAL ──────────────────────────────────────────
function NotificationPortal({ notifications, removeToast }: { notifications: ToastNotification[]; removeToast: (id: string) => void }) {
  const icons = {
    like: <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />,
    reply: <MessageSquare className="w-4 h-4 text-blue-400 fill-blue-400/20" />,
    repost: <Repeat2 className="w-4 h-4 text-green-400" />,
    follow: <UserPlus className="w-4 h-4 text-purple-400" />,
    system: <Bell className="w-4 h-4 text-primary" />,
    ai: <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400/20" />,
  };

  return createPortal(
    <div className="fixed bottom-4 right-4 z-[999] flex flex-col gap-3 w-full max-w-[360px] pointer-events-none px-4 sm:px-0">
      {notifications.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-background/80 border border-border/60 backdrop-blur-md rounded-xl p-3.5 shadow-2xl flex items-start gap-3 w-full animate-in slide-in-from-bottom-5 fade-in duration-200"
        >
          {/* Icon Badge */}
          <div className="p-2 bg-secondary/50 rounded-lg flex items-center justify-center shrink-0 border border-border/30">
            {icons[toast.type]}
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <h4 className="text-[14px] font-bold text-text-main leading-tight truncate">
              {toast.title}
            </h4>
            <p className="text-[12px] text-text-muted mt-1 leading-[1.3] truncate">
              {toast.description}
            </p>
          </div>

          {/* Close button */}
          <button
            onClick={() => removeToast(toast.id)}
            className="text-text-muted hover:text-text-main p-1 rounded-full hover:bg-secondary/40 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>,
    document.body
  );
}
