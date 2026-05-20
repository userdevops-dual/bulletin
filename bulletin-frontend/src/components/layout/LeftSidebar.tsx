"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Search, Bell, Mail, User, Feather, Bookmark, Cpu, Sun, Moon, Settings } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useState } from 'react';
import ComposeModal from '../modals/ComposeModal';

// Settings REMOVED from here — moved to bottom buttons
const navItems = [
  { icon: Home, label: 'Home', href: '/' },
  { icon: Search, label: 'Explore', href: '/explore' },
  { icon: Bell, label: 'Notifications', href: '/notifications' },
  { icon: Mail, label: 'Messages', href: '/messages' },
  { icon: Bookmark, label: 'Bookmarks', href: '/bookmarks' },
  { icon: Cpu, label: 'AI', href: '/ai' },
  { icon: User, label: 'Profile', href: '/profile' },
];

export default function LeftSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoggedIn } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  const isDark = theme === 'dark';

  return (
    <aside
      className="sticky top-0 hidden md:flex flex-col h-screen w-[68px] xl:w-[260px] py-2 px-2 xl:px-4 flex-shrink-0"
      style={{ borderRight: '1px solid var(--border)' }}
    >
      {/* Logo */}
      <Link href="/"
        className="flex items-center justify-center xl:justify-start w-12 h-12 rounded-full transition-colors mb-1"
        style={{ ['--tw-ring-shadow' as string]: 'none' }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
      >
        <Feather className="w-7 h-7" style={{ color: 'var(--primary)' }} strokeWidth={1.8} />
      </Link>

      {/* Navigation */}
      <nav className="flex flex-col gap-0.5 w-full flex-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.label} href={item.href}
              className="flex items-center justify-center xl:justify-start gap-4 px-3 py-2.5 rounded-full transition-colors"
              style={{ color: 'var(--text-main)' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <item.icon
                className="w-[26px] h-[26px] flex-shrink-0"
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <span className={`hidden xl:block text-[17px] ${isActive ? 'font-bold' : 'font-normal'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Post Button */}
      <button
        onClick={() => { if (!isLoggedIn) router.push('/login'); else setIsComposeOpen(true); }}
        className="mt-2 font-bold rounded-full w-12 h-12 xl:w-full xl:h-[46px] flex items-center justify-center transition-colors bg-primary text-background hover:opacity-90"
      >
        <Feather className="w-5 h-5 xl:hidden" strokeWidth={2} />
        <span className="hidden xl:block text-[15px]">Post</span>
      </button>

      {/* ─── BOTTOM BUTTONS ─────────────────────── */}
      <div className="mt-3 flex items-center justify-center xl:justify-start gap-2">
        {/* Theme Toggle button */}
        <button
          onClick={toggleTheme}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="w-10 h-10 flex items-center justify-center rounded-full transition-colors"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          {isDark ? <Sun className="w-5 h-5" strokeWidth={1.8} /> : <Moon className="w-5 h-5" strokeWidth={1.8} />}
        </button>

        {/* Settings button */}
        <button
          onClick={() => router.push('/settings')}
          title="Settings"
          className="w-10 h-10 flex items-center justify-center rounded-full transition-colors"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <Settings className="w-5 h-5" strokeWidth={1.8} />
        </button>
      </div>

      {/* User profile or Sign In */}
      <div className="mt-2 mb-1">
        {isLoggedIn && user ? (
          <Link
            href="/profile"
            className="flex items-center justify-center xl:justify-between p-2.5 rounded-full transition-colors cursor-pointer"
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div
                  className={`w-9 h-9 rounded-full bg-gradient-to-br ${user.avatarColor} flex items-center justify-center text-[15px] font-bold`}
                  style={{ color: 'rgba(15,20,25,0.7)' }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="hidden xl:flex flex-col ml-2.5 flex-1 overflow-hidden">
              <span className="text-[14px] font-bold truncate" style={{ color: 'var(--text-main)' }}>{user.name}</span>
              <span className="text-[13px] truncate" style={{ color: 'var(--text-muted)' }}>{user.handle}</span>
            </div>
          </Link>
        ) : (
          <Link
            href="/login"
            className="flex items-center justify-center xl:justify-start px-3 py-2.5 rounded-full transition-colors gap-3"
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <User className="w-6 h-6" strokeWidth={1.8} style={{ color: 'var(--text-muted)' }} />
            <span className="hidden xl:block text-[15px]" style={{ color: 'var(--text-muted)' }}>Sign in</span>
          </Link>
        )}
      </div>

      {isComposeOpen && <ComposeModal onClose={() => setIsComposeOpen(false)} />}
    </aside>
  );
}
