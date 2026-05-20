"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Search, Bell, User, Feather } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import ComposeModal from '../modals/ComposeModal';

const mobileNavItems = [
  { icon: Home, href: '/' },
  { icon: Search, href: '/explore' },
  { icon: Feather, href: '/compose', isAction: true },
  { icon: Bell, href: '/notifications' },
  { icon: User, href: '/profile' },
];

export default function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  // Don't show on login page
  if (pathname === '/login') return null;

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/90 backdrop-blur-md border-t border-border flex justify-around items-center py-2 px-4 pb-safe">
        {mobileNavItems.map((item) => {
          const isActive = pathname === item.href;
          
          if (item.isAction) {
            return (
              <button
                key={item.href}
                onClick={() => { if (!isLoggedIn) router.push('/login'); else setIsComposeOpen(true); }}
                className="w-12 h-12 rounded-full bg-primary flex items-center justify-center hover:opacity-90 transition-opacity"
              >
                <item.icon className="w-6 h-6 text-background" />
              </button>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className="p-3 rounded-full transition-colors"
            >
              <item.icon className={`w-6 h-6 ${isActive ? 'text-primary' : 'text-text-muted'}`} />
            </Link>
          );
        })}
      </nav>
      {isComposeOpen && <ComposeModal onClose={() => setIsComposeOpen(false)} />}
    </>
  );
}
