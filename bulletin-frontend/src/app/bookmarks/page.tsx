"use client";

import { useState, useEffect } from 'react';
import { Bookmark } from 'lucide-react';
import PostCard from '@/components/feed/PostCard';
import PostSkeleton from '@/components/feed/PostSkeleton';
import { postsApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { PostData } from '@/components/feed/PostCard';
import { getBookmarkedPostsByUser } from '@/lib/postStore';

export default function BookmarksPage() {
  const { user, isLoggedIn } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState<PostData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    postsApi.getBookmarks()
      .then((data: any) => setPosts(data.posts))
      .catch(() => {
        if (user) {
          const localBookmarked = getBookmarkedPostsByUser(user.id);
          setPosts(localBookmarked as any);
        } else {
          setPosts([]);
        }
      })
      .finally(() => setIsLoading(false));
  }, [isLoggedIn, router, user]);

  const handleDelete = (id: string) => setPosts(prev => prev.filter(p => p.id !== id));

  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur-md border-b border-border px-4 py-3">
        <h1 className="text-[17px] font-bold">Bookmarks</h1>
        {user && <p className="text-[13px] text-text-muted">@{user.username}</p>}
      </header>

      {isLoading ? (
        Array.from({ length: 4 }).map((_, i) => <PostSkeleton key={i} />)
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <Bookmark className="w-12 h-12 text-border mb-4" strokeWidth={1.5} />
          <h2 className="text-[20px] font-extrabold mb-2">Save posts for later</h2>
          <p className="text-text-muted text-[15px]">
            Bookmark posts to easily find them again in the future.
          </p>
        </div>
      ) : (
        posts.map(post => <PostCard key={post.id} post={post} onDelete={handleDelete} />)
      )}
    </div>
  );
}
