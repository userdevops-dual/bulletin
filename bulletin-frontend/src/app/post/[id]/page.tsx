"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Lock } from 'lucide-react';
import PostCard, { PostData } from '@/components/feed/PostCard';
import PostSkeleton from '@/components/feed/PostSkeleton';
import CreatePost from '@/components/feed/CreatePost';
import { postsApi } from '@/services/api';
import { getAllPosts } from '@/lib/postStore';
import { useAuth } from '@/context/AuthContext';

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [post, setPost] = useState<PostData | null>(null);
  const [replies, setReplies] = useState<PostData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      postsApi.getPost(id),
      postsApi.getReplies(id),
    ])
      .then(([postData, replyData]: any) => {
        setPost(postData.post);
        setReplies(replyData.replies);
      })
      .catch(() => {
        // Fallback for local testing / offline dev mode
        const allPosts = getAllPosts();
        const foundPost = allPosts.find(p => p.id === id);
        if (foundPost) {
          setPost(foundPost as any);
          const foundReplies = allPosts.filter(p => p.replyToId === id);
          setReplies(foundReplies as any);
        }
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleReply = (newReply: PostData) => {
    setReplies(prev => [...prev, newReply]);
  };

  const allowedToReply = !post || !user || post.authorId === user.id || 
    post.replySetting === 'EVERYONE' || !post.replySetting ||
    (post.replySetting === 'MENTIONED' && post.content.toLowerCase().includes(`@${user.username}`.toLowerCase())) ||
    (post.replySetting === 'FOLLOWERS' && true); // Mock followers condition

  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur-md flex items-center gap-5 px-4 py-2 border-b border-border">
        <button onClick={() => router.back()}
          className="p-1.5 rounded-full hover:bg-white/[0.08] transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[17px] font-bold">Post</h1>
      </header>

      {isLoading ? (
        <PostSkeleton />
      ) : post ? (
        <>
          <div className="border-b border-border">
            <PostCard post={post} />
            {/* Expanded metrics */}
            <div className="px-4 py-3 border-b border-border flex items-center gap-5 text-[14px]">
              <span><span className="font-bold">{post.metrics.reposts}</span> <span className="text-text-muted">Reposts</span></span>
              <span><span className="font-bold">{post.metrics.likes}</span> <span className="text-text-muted">Likes</span></span>
              <span><span className="font-bold">{post.metrics.views}</span> <span className="text-text-muted">Views</span></span>
            </div>
          </div>

          {allowedToReply ? (
            <CreatePost
              placeholder="Post your reply"
              replyToId={id}
              onPost={handleReply as any}
            />
          ) : (
            <div className="flex items-center gap-3 px-4 py-3 bg-secondary/10 border-b border-border text-text-muted select-none">
              <Lock className="w-4 h-4 text-text-muted shrink-0" />
              <span className="text-[13.5px]">
                {post.replySetting === 'MENTIONED' ? (
                  `Only users mentioned by @${post.author.handle || 'author'} can reply to this post.`
                ) : (
                  `Only people followed by @${post.author.handle || 'author'} can reply to this post.`
                )}
              </span>
            </div>
          )}

          <div>
            {replies.map(reply => <PostCard key={reply.id} post={reply} />)}
          </div>
        </>
      ) : (
        <div className="py-16 text-center text-text-muted text-[15px]">Post not found.</div>
      )}
    </div>
  );
}
