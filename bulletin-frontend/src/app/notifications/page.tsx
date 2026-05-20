"use client";

import { Heart, MessageCircle, Repeat2, UserPlus, AtSign, Star } from 'lucide-react';

type NotificationType = 'like' | 'reply' | 'repost' | 'follow' | 'mention';

interface Notification {
  id: string;
  type: NotificationType;
  user: { name: string; avatarColor: string };
  content: string;
  timestamp: string;
  isRead: boolean;
}

const mockNotifications: Notification[] = [
  { id: '1', type: 'like', user: { name: 'Sarah Chen', avatarColor: 'from-purple-500 to-pink-500' }, content: 'liked your post "Our recommendation engine just got a major upgrade..."', timestamp: '2m', isRead: false },
  { id: '2', type: 'follow', user: { name: 'Alex Rizwan', avatarColor: 'from-green-400 to-cyan-500' }, content: 'followed you', timestamp: '15m', isRead: false },
  { id: '3', type: 'repost', user: { name: 'Priya Sharma', avatarColor: 'from-yellow-400 to-red-500' }, content: 'reposted your post "The difference between a junior and senior dev..."', timestamp: '1h', isRead: false },
  { id: '4', type: 'reply', user: { name: 'James O\'Brien', avatarColor: 'from-indigo-400 to-purple-600' }, content: 'replied to your post: "Absolutely agree. Simplicity is underrated in our industry."', timestamp: '2h', isRead: true },
  { id: '5', type: 'mention', user: { name: 'Fatima Al-Rashid', avatarColor: 'from-primary to-emerald-400' }, content: 'mentioned you in a post: "Just saw @bulletin_sys\'s new ranking algorithm. This is next level."', timestamp: '3h', isRead: true },
  { id: '6', type: 'like', user: { name: 'Luca Moretti', avatarColor: 'from-rose-400 to-accent' }, content: 'liked your post "Dark mode isn\'t a feature — it\'s a lifestyle..."', timestamp: '5h', isRead: true },
  { id: '7', type: 'follow', user: { name: 'Yuki Tanaka', avatarColor: 'from-primary to-blue-600' }, content: 'followed you', timestamp: '8h', isRead: true },
  { id: '8', type: 'like', user: { name: 'TechCrunch', avatarColor: 'from-green-400 to-cyan-500' }, content: 'and 47 others liked your post "Just open-sourced our feed ranking algorithm..."', timestamp: '1d', isRead: true },
];

const iconMap: Record<NotificationType, { icon: typeof Heart; color: string; bg: string }> = {
  like: { icon: Heart, color: 'text-accent', bg: 'bg-accent/10' },
  reply: { icon: MessageCircle, color: 'text-primary', bg: 'bg-primary/10' },
  repost: { icon: Repeat2, color: 'text-green-500', bg: 'bg-green-500/10' },
  follow: { icon: UserPlus, color: 'text-primary', bg: 'bg-primary/10' },
  mention: { icon: AtSign, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
};

export default function NotificationsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-secondary px-4 py-3">
        <h1 className="text-xl font-bold">Notifications</h1>
      </header>

      {/* Notification Items */}
      <div>
        {mockNotifications.map((notif) => {
          const { icon: Icon, color, bg } = iconMap[notif.type];
          return (
            <div
              key={notif.id}
              className={`flex gap-3 px-4 py-4 border-b border-secondary hover:bg-secondary/20 transition-colors cursor-pointer ${
                !notif.isRead ? 'bg-primary/[0.03]' : ''
              }`}
            >
              {/* Icon */}
              <div className={`w-10 h-10 rounded-full ${bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-5 h-5 ${color} ${notif.type === 'like' ? 'fill-current' : ''}`} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {/* Mini Avatar */}
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${notif.user.avatarColor} flex-shrink-0`} />
                  {!notif.isRead && (
                    <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                  )}
                </div>
                <p className="text-[15px]">
                  <span className="font-bold hover:underline">{notif.user.name}</span>
                  {' '}<span className="text-text-muted">{notif.content}</span>
                </p>
                <p className="text-xs text-text-muted mt-1">{notif.timestamp}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
