"use client";

import { Cpu, Sparkles, Newspaper, TrendingUp, MessageSquare } from 'lucide-react';

const aiFeatures = [
  { icon: Newspaper, title: 'AI News Feed', desc: 'Curated news from across the web, summarized and ranked by relevance.', status: 'Coming soon' },
  { icon: TrendingUp, title: 'Trend Analysis', desc: 'Deep analysis of trending topics with context and insights.', status: 'Coming soon' },
  { icon: Sparkles, title: 'Smart Recommendations', desc: 'AI-powered content and account recommendations based on your interests.', status: 'Coming soon' },
  { icon: MessageSquare, title: 'Ask Bulletin AI', desc: 'Chat with an AI assistant that understands your feed and social context.', status: 'Coming soon' },
];

export default function AIPage() {
  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur-md border-b border-border px-4 py-3">
        <h1 className="text-[17px] font-bold flex items-center gap-2">
          <Cpu className="w-5 h-5 text-primary" strokeWidth={1.8} />
          Bulletin AI
        </h1>
      </header>

      <div className="p-6">
        <div className="max-w-lg">
          <h2 className="text-[24px] font-extrabold mb-1">Intelligence, built in.</h2>
          <p className="text-text-muted text-[15px] mb-8">
            Bulletin AI will bring you smarter content discovery, real-time news, and personalized insights — all natively inside the platform.
          </p>

          <div className="space-y-3">
            {aiFeatures.map((f) => (
              <div key={f.title} className="flex items-start gap-4 p-4 rounded-xl border border-border hover:bg-white/[0.02] transition-colors">
                <div className="p-2 rounded-lg bg-primary/10">
                  <f.icon className="w-5 h-5 text-primary" strokeWidth={1.8} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-[15px]">{f.title}</h3>
                    <span className="text-[11px] text-text-muted bg-secondary px-2 py-0.5 rounded-full border border-border">{f.status}</span>
                  </div>
                  <p className="text-text-muted text-[13px] mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-4 rounded-xl border border-primary/20 bg-primary/5">
            <p className="text-[13px] text-text-muted">
              <span className="text-primary font-medium">Note:</span> AI features are under active development. News and articles will be fetched from external sources with clean, minimal attribution — never with third-party branding banners.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
