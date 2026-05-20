"use client";

import { MessageCircle, Repeat2, Heart, Share, BarChart2, Bookmark, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { postsApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import Link from 'next/link';
import { toggleLike as storeToggleLike, toggleRepost as storeToggleRepost, toggleBookmark as storeToggleBookmark } from '@/lib/postStore';

export interface PostData {
  id: string;
  authorId: string;
  author: { name: string; handle: string; avatarColor: string };
  content: string;
  timestamp: string;
  createdAt?: Date | string;
  replyToId?: string;
  metrics: { replies: number; reposts: number; likes: number; views: number; bookmarks?: number };
  likedBy?: string[];
  repostedBy?: string[];
  bookmarkedBy?: string[];
  isLiked?: boolean;
  isReposted?: boolean;
  isBookmarked?: boolean;
  replySetting?: 'EVERYONE' | 'FOLLOWERS' | 'MENTIONED';
}

function fmt(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
}

export default function PostCard({ post, onDelete }: { post: PostData; onDelete?: (id: string) => void }) {
  const { user } = useAuth();
  const { triggerToast } = useNotifications();
  const router = useRouter();

  const initLiked = post.isLiked ?? (user ? (post.likedBy || []).includes(user.id) : false);
  const initReposted = post.isReposted ?? (user ? (post.repostedBy || []).includes(user.id) : false);
  const initBookmarked = post.isBookmarked ?? (user ? (post.bookmarkedBy || []).includes(user.id) : false);

  const [liked, setLiked] = useState(initLiked);
  const [likeCount, setLikeCount] = useState(post.metrics.likes);
  const [reposted, setReposted] = useState(initReposted);
  const [repostCount, setRepostCount] = useState(post.metrics.reposts);
  const [bookmarked, setBookmarked] = useState(initBookmarked);

  const isOwn = user?.id === post.authorId;

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { router.push('/login'); return; }
    
    // Optimistic UI Component State
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(prev => newLiked ? prev + 1 : Math.max(prev - 1, 0));
    
    // Sync with global store so Profile tabs work
    storeToggleLike(post.id, user.id);
    
    try { await postsApi.toggleLike(post.id); } catch {
      // Revert if API fails
      setLiked(!newLiked);
      setLikeCount(prev => newLiked ? Math.max(prev - 1, 0) : prev + 1);
      storeToggleLike(post.id, user.id); // Revert store
    }
  };

  const handleRepost = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { router.push('/login'); return; }
    
    const newReposted = !reposted;
    setReposted(newReposted);
    setRepostCount(prev => newReposted ? prev + 1 : Math.max(prev - 1, 0));
    
    storeToggleRepost(post.id, user.id);
    
    try { await postsApi.toggleRepost(post.id); } catch {
      setReposted(!newReposted);
      setRepostCount(prev => newReposted ? Math.max(prev - 1, 0) : prev + 1);
      storeToggleRepost(post.id, user.id); // Revert store
    }
  };

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { router.push('/login'); return; }
    const newBookmarked = !bookmarked;
    setBookmarked(newBookmarked);
    storeToggleBookmark(post.id, user.id);
    
    try { await postsApi.toggleBookmark(post.id); } catch {
      setBookmarked(!newBookmarked);
      storeToggleBookmark(post.id, user.id);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await postsApi.deletePost(post.id);
      onDelete?.(post.id);
    } catch (err) {
      console.error('Delete failed', err);
    }
  };

  const authorHref = user && post.authorId === user.id ? '/profile' : `/profile/${post.authorId}`;

  return (
    <article
      className="px-4 py-3 border-b border-border hover:bg-white/[0.02] transition-colors cursor-pointer flex gap-3"
      onClick={() => router.push(`/post/${post.id}`)}
    >
      {/* Avatar */}
      <Link href={authorHref} onClick={(e) => e.stopPropagation()} className="flex-shrink-0">
        <div className="w-10 h-10 rounded-full overflow-hidden hover:opacity-80 transition-opacity flex items-center justify-center">
          {post.author.avatarUrl || (user && post.authorId === user.id && user.avatarUrl) ? (
            <img src={post.author.avatarUrl || user?.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${post.author.avatarColor} flex items-center justify-center text-background/70 font-bold text-[14px]`}>
              {post.author.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </Link>

      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1 text-[15px] flex-wrap min-w-0">
            <Link href={authorHref} onClick={(e) => e.stopPropagation()}
              className="font-bold hover:underline truncate">{post.author.name}</Link>
            <span className="text-text-muted truncate text-[14px]">{post.author.handle}</span>
            <span className="text-text-muted">·</span>
            <span className="text-text-muted text-[14px]">{post.timestamp}</span>
          </div>
          {isOwn && (
            <button onClick={handleDelete}
              className="flex-shrink-0 p-1 text-text-muted hover:text-rose-500 transition-colors rounded-full hover:bg-rose-500/10">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Content */}
        <p className="mt-0.5 text-[15px] leading-[20px] whitespace-pre-wrap">{post.content}</p>

        {/* Actions */}
        <div className="flex items-center justify-between mt-2.5 max-w-[400px] -ml-1.5 text-text-muted">
          <button onClick={(e) => { e.stopPropagation(); router.push(`/post/${post.id}`); }}
            className="flex items-center gap-1 hover:text-primary group transition-colors">
            <div className="p-1.5 rounded-full group-hover:bg-primary/10">
              <MessageCircle className="w-[18px] h-[18px]" />
            </div>
            <span className="text-[13px]">{fmt(post.metrics.replies)}</span>
          </button>

          <button onClick={handleRepost}
            className={`flex items-center gap-1 group transition-colors ${reposted ? 'text-green-500' : 'hover:text-green-500'}`}>
            <div className={`p-1.5 rounded-full ${reposted ? 'bg-green-500/10' : 'group-hover:bg-green-500/10'}`}>
              <Repeat2 className="w-[18px] h-[18px]" />
            </div>
            <span className="text-[13px]">{fmt(repostCount)}</span>
          </button>

          <button onClick={handleLike}
            className={`flex items-center gap-1 group transition-colors ${liked ? 'text-rose-500' : 'hover:text-rose-500'}`}>
            <div className={`p-1.5 rounded-full ${liked ? 'bg-rose-500/10' : 'group-hover:bg-rose-500/10'}`}>
              <Heart className={`w-[18px] h-[18px] ${liked ? 'fill-current' : ''}`} />
            </div>
            <span className="text-[13px]">{fmt(likeCount)}</span>
          </button>

          <button onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 hover:text-primary group transition-colors">
            <div className="p-1.5 rounded-full group-hover:bg-primary/10">
              <BarChart2 className="w-[18px] h-[18px]" />
            </div>
            <span className="text-[13px]">{fmt(post.metrics.views)}</span>
          </button>

          <button onClick={handleBookmark}
            className={`transition-colors group ${bookmarked ? 'text-primary' : 'hover:text-primary'}`}>
            <div className="p-1.5 rounded-full group-hover:bg-primary/10">
              <Bookmark className={`w-[18px] h-[18px] ${bookmarked ? 'fill-current' : ''}`} />
            </div>
          </button>
        </div>
      </div>
    </article>
  );
}
