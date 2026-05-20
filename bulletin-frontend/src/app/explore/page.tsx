"use client";

import { Search, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import PostCard from '@/components/feed/PostCard';

const trendingTopics = [
  { category: 'Technology', title: '#ArtificialIntelligence', posts: '245K' },
  { category: 'Business', title: '#StartupLife', posts: '189K' },
  { category: 'Sports', title: 'Champions League Final', posts: '312K' },
  { category: 'Entertainment', title: '#NewMusicFriday', posts: '156K' },
  { category: 'Science', title: '#SpaceExploration', posts: '98K' },
  { category: 'Gaming', title: '#GTA6', posts: '501K' },
  { category: 'Politics', title: 'Climate Summit 2026', posts: '267K' },
  { category: 'Tech', title: '#BulletinLaunch', posts: '78K' },
];

const exploreTabs = ['For you', 'Trending', 'News', 'Sports', 'Entertainment'] as const;

const explorePosts = Array.from({ length: 6 }, (_, i) => ({
  id: `explore-${i}`,
  author: {
    name: ['TechCrunch', 'Bloomberg', 'The Verge', 'Reuters', 'Wired', 'Ars Technica'][i],
    handle: ['@techcrunch', '@bloomberg', '@verge', '@reuters', '@wired', '@arstechnica'][i],
    avatarColor: ['from-green-400 to-cyan-500', 'from-blue-500 to-indigo-600', 'from-purple-500 to-pink-500', 'from-orange-400 to-red-500', 'from-primary to-blue-600', 'from-yellow-400 to-orange-500'][i],
  },
  content: [
    "BREAKING: AI startup raises $500M in Series D, valued at $8B. The race for AGI accelerates. 🚀",
    "Markets rally as Fed signals rate cuts. S&P 500 hits all-time high. Investors optimistic about Q3 earnings.",
    "Exclusive: Inside the next-gen social platform that's challenging X. Meet Bulletin — darker, faster, smarter.",
    "World leaders convene for emergency climate summit as temperatures break records for 5th consecutive month.",
    "The future of computing is here: quantum processors now outperform classical supercomputers on real-world tasks.",
    "Review: The new AR glasses from Apple are genuinely magical. This is the future we were promised. ✨",
  ][i],
  timestamp: ['1h', '3h', '5h', '8h', '12h', '1d'][i],
  metrics: {
    replies: Math.floor(Math.random() * 500),
    reposts: Math.floor(Math.random() * 2000),
    likes: Math.floor(Math.random() * 5000),
    views: Math.floor(Math.random() * 200000),
  },
  isLiked: i === 2,
  isReposted: false,
}));

export default function ExplorePage() {
  const [activeTab, setActiveTab] = useState('For you');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="flex flex-col min-h-screen">
      {/* Sticky Search Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-4 pt-3 pb-0 border-b border-secondary">
        <div className="flex items-center bg-secondary/50 focus-within:bg-background focus-within:border-primary border border-transparent rounded-full px-4 py-2.5 transition-all mb-3">
          <Search className="w-5 h-5 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Bulletin..."
            className="bg-transparent border-none outline-none w-full ml-3 text-text-main placeholder-text-muted"
          />
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto no-scrollbar">
          {exploreTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-shrink-0 flex justify-center px-6 hover:bg-secondary/40 cursor-pointer transition-colors"
            >
              <div className={`py-3 font-bold text-sm border-b-4 transition-all whitespace-nowrap ${
                activeTab === tab ? 'border-primary text-text-main' : 'border-transparent text-text-muted'
              }`}>
                {tab}
              </div>
            </button>
          ))}
        </div>
      </header>

      {/* Trending Section */}
      <div className="border-b border-secondary">
        <h2 className="text-xl font-extrabold px-4 pt-4 pb-2 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Trending
        </h2>
        {trendingTopics.slice(0, 5).map((topic, i) => (
          <div key={i} className="px-4 py-3 hover:bg-secondary/20 cursor-pointer transition-colors">
            <p className="text-xs text-text-muted">{i + 1} · {topic.category} · Trending</p>
            <p className="font-bold mt-0.5">{topic.title}</p>
            <p className="text-xs text-text-muted mt-0.5">{topic.posts} posts</p>
          </div>
        ))}
        <button className="w-full text-left px-4 py-3 text-primary hover:bg-secondary/20 transition-colors text-sm">
          Show more
        </button>
      </div>

      {/* Explore Posts */}
      <div>
        {explorePosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
