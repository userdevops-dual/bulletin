import { Search } from 'lucide-react';

export default function RightSidebar() {
  return (
    <aside className="sticky top-0 hidden lg:flex flex-col h-screen w-[280px] xl:w-[320px] py-3 pl-8 pr-2 overflow-y-auto">
      {/* Search Bar */}
      <div className="sticky top-0 bg-background pb-3 z-10">
        <div className="flex items-center bg-secondary border border-border focus-within:border-primary/50 rounded-full px-4 py-2 transition-colors">
          <Search className="w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search"
            className="bg-transparent border-none outline-none w-full ml-3 text-[14px] text-text-main placeholder-text-muted"
          />
        </div>
      </div>

      {/* Trending */}
      <div className="bg-secondary/50 rounded-2xl overflow-hidden mt-1">
        <h2 className="text-[18px] font-extrabold px-4 pt-3 pb-2">Trends for you</h2>
        
        {[
          { topic: 'Technology', title: '#AI', posts: '124K' },
          { topic: 'Sports', title: 'Champions League', posts: '89K' },
          { topic: 'Entertainment', title: '#BulletinLaunch', posts: '50K' },
          { topic: 'Business', title: '#StartupLife', posts: '34K' },
        ].map((trend, i) => (
          <div key={i} className="cursor-pointer hover:bg-white/[0.03] px-4 py-2.5 transition-colors">
            <p className="text-[13px] text-text-muted">{trend.topic} · Trending</p>
            <p className="font-bold text-[14px] mt-0.5">{trend.title}</p>
            <p className="text-[13px] text-text-muted mt-0.5">{trend.posts} posts</p>
          </div>
        ))}
        <button className="w-full text-left px-4 py-3 text-primary hover:bg-white/[0.03] transition-colors text-[14px]">
          Show more
        </button>
      </div>

      {/* Who to follow */}
      <div className="bg-secondary/50 rounded-2xl overflow-hidden mt-4">
        <h2 className="text-[18px] font-extrabold px-4 pt-3 pb-2">Who to follow</h2>
        
        {[
          { name: 'Elon Musk', handle: '@elonmusk' },
          { name: 'OpenAI', handle: '@OpenAI' },
          { name: 'Bulletin Engine', handle: '@bulletin_sys' },
        ].map((user, i) => (
          <div key={i} className="flex items-center justify-between cursor-pointer hover:bg-white/[0.03] px-4 py-2.5 transition-colors">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-secondary overflow-hidden border border-border">
                <div className="w-full h-full bg-gradient-to-br from-secondary to-border" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-[14px]">{user.name}</span>
                <span className="text-text-muted text-[13px]">{user.handle}</span>
              </div>
            </div>
            <button className="bg-text-main text-background font-bold text-[13px] px-4 py-1.5 rounded-full hover:bg-text-main/90 transition-colors">
              Follow
            </button>
          </div>
        ))}
        <button className="w-full text-left px-4 py-3 text-primary hover:bg-white/[0.03] transition-colors text-[14px]">
          Show more
        </button>
      </div>
      
      {/* Footer */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-4 px-2 text-[12px] text-text-muted">
        <span className="hover:underline cursor-pointer">Terms</span>
        <span className="hover:underline cursor-pointer">Privacy</span>
        <span className="hover:underline cursor-pointer">Cookies</span>
        <span>© 2026 Bulletin</span>
      </div>
    </aside>
  );
}
