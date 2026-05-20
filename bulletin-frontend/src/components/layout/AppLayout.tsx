"use client";

import { usePathname } from 'next/navigation';
import LeftSidebar from "./LeftSidebar";
import RightSidebar from "./RightSidebar";
import MobileNav from "./MobileNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // On the login page, render full screen without sidebars or borders
  if (pathname === '/login') {
    return <main className="w-full min-h-screen">{children}</main>;
  }

  // On all other pages, render the 3-column layout
  return (
    <>
      <div className="w-full flex justify-center min-h-screen">
        <div className="flex w-full max-w-[1280px] justify-between">
          {/* LEFT SIDEBAR */}
          <LeftSidebar />

          {/* CENTER CONTENT */}
          <main
            className="w-full max-w-[600px] lg:max-w-[640px] shrink-0 min-h-screen pb-16 md:pb-0"
            style={{ borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}
          >
            {children}
          </main>

          {/* RIGHT SIDEBAR */}
          <RightSidebar />
        </div>
      </div>
      
      {/* Mobile Navigation (only on main app) */}
      <MobileNav />
    </>
  );
}
