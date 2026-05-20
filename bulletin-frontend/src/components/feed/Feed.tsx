"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import PostCard from '@/components/feed/PostCard';
import PostSkeleton from '@/components/feed/PostSkeleton';
import CreatePost from '@/components/feed/CreatePost';
import { postsApi } from '@/services/api';
import { getAllPosts, Post } from '@/lib/postStore';

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [activeTab, setActiveTab] = useState<'foryou' | 'following'>('foryou');
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [backendAvailable, setBackendAvailable] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);
  const PAGE = 20;

  const loadPosts = useCallback(async (reset = false) => {
    const currentOffset = reset ? 0 : offset;
    if (!reset && isFetchingMore) return;

    reset ? setIsLoading(true) : setIsFetchingMore(true);

    try {
      const data = await postsApi.getFeed(PAGE, currentOffset) as any;
      const newPosts: Post[] = data.posts;
      setBackendAvailable(true);
      setPosts(prev => reset ? newPosts : [...prev, ...newPosts]);
      setHasMore(data.hasMore);
      setOffset(currentOffset + PAGE);
    } catch {
      // Backend not running — use local store
      const local = getAllPosts();
      setPosts(local);
      setHasMore(false);
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  }, [offset, isFetchingMore]);

  useEffect(() => { loadPosts(true); }, [activeTab]); // eslint-disable-line

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && hasMore && !isFetchingMore) loadPosts(); },
      { threshold: 0.1 }
    );
    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [loadPosts, hasMore, isFetchingMore]);

  const handleNewPost = (post: Post) => {
    setPosts(prev => [post, ...prev]);
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur-md border-b border-border">
        <h1 className="text-[17px] font-bold px-4 pt-3 pb-1.5">Home</h1>
        <div className="flex">
          {(['foryou', 'following'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className="flex-1 flex justify-center hover:bg-white/[0.03] transition-colors">
              <div className={`py-3 text-[14px] font-bold border-b-[3px] transition-colors ${
                activeTab === tab ? 'border-primary text-text-main' : 'border-transparent text-text-muted'
              }`}>
                {tab === 'foryou' ? 'For you' : 'Following'}
              </div>
            </button>
          ))}
        </div>
      </header>

      <CreatePost onPost={handleNewPost} />

      {isLoading ? (
        <>{Array.from({ length: 5 }).map((_, i) => <PostSkeleton key={i} />)}</>
      ) : (
        <>
          {posts.length === 0 && (
            <div className="py-16 text-center text-text-muted text-[15px]">
              {activeTab === 'following' ? 'Follow some people to see their posts here.' : 'No posts yet. Be the first to post!'}
            </div>
          )}
          {posts.map((post) => <PostCard key={post.id} post={post} />)}
        </>
      )}

      <div ref={loaderRef} className="py-4">
        {isFetchingMore && <><PostSkeleton /><PostSkeleton /></>}
      </div>
    </div>
  );
}
