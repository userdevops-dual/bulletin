"use client";

import { ImagePlus, Smile, Loader2, Globe, Film, BarChart2, CalendarClock, X, ChevronDown, UserCheck, AtSign } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { postsApi } from '@/services/api';
import { addPost, Post } from '@/lib/postStore';
import Link from 'next/link';
import Image from 'next/image';

const EMOJIS = [
  '😀', '😂', '🔥', '👏', '🚀', '💻', '💡', '❤️', 
  '✨', '👍', '👀', '🎉', '💯', '🤔', '🙌', '😎',
  '😍', '🌟', '🎨', '💪', '🥳', '👇', '🤷', '⚡'
];

interface CreatePostProps {
  onPost?: (post: Post) => void;
  placeholder?: string;
  replyToId?: string;
  isModal?: boolean;
}

export default function CreatePost({ onPost, placeholder = "What is happening?!", replyToId, isModal = false }: CreatePostProps) {
  const { user } = useAuth();
  const { triggerToast } = useNotifications();
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
  const [replySetting, setReplySetting] = useState<'EVERYONE' | 'FOLLOWERS' | 'MENTIONED'>('EVERYONE');
  const [showReplySettings, setShowReplySettings] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxChars = 500; // Updated schema size
  const remaining = maxChars - content.length;
  const isOverLimit = remaining < 0;

  // Load draft on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedDraft = localStorage.getItem('bulletin_post_draft');
      if (savedDraft) {
        setContent(savedDraft);
      }
    }
  }, []);

  // Auto-save draft
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (content.trim()) {
        localStorage.setItem('bulletin_post_draft', content);
      } else {
        localStorage.removeItem('bulletin_post_draft');
      }
    }
  }, [content]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [content]);

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (mediaFiles.length + files.length > 4) {
        alert("You can only upload up to 4 images/videos.");
        return;
      }
      setMediaFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setMediaPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeMedia = (index: number) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
    setMediaPreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handlePost = async () => {
    if ((!content.trim() && mediaFiles.length === 0) || isOverLimit || !user || isPosting) return;
    setIsPosting(true);

    try {
      // In production, upload mediaFiles to S3/CDN here and get URLs.
      // For now, we mock the URLs.
      const media = mediaPreviews.map(url => ({ type: 'IMAGE', url }));
      
      const payload = {
        content: content.trim(),
        replyToId,
        media,
        replySetting
      };

      const data = await postsApi.createPost(payload) as any;
      const post: Post = data.post || data; // Adapt to API response
      triggerToast("Post published!", "Your post is now live on Bulletin.", "system");
      onPost?.(post);
    } catch {
      // Fallback for local testing
      const localPost: Post = {
        id: `local_${user.id}_${Date.now()}`,
        authorId: user.id,
        author: { name: user.name, handle: user.handle, avatarColor: user.avatarColor },
        content: content.trim(),
        timestamp: 'now',
        createdAt: new Date(),
        metrics: { replies: 0, reposts: 0, likes: 0, views: 1, bookmarks: 0 },
        likedBy: [],
        repostedBy: [],
        bookmarkedBy: [],
        media: mediaPreviews.map(url => ({ type: 'IMAGE', url })),
        replyToId,
        replySetting
      };
      addPost(localPost);
      triggerToast("Post published (Offline mode)", "Your post has been saved locally.", "system");
      onPost?.(localPost);
    } finally {
      setContent('');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('bulletin_post_draft');
      }
      setMediaFiles([]);
      setMediaPreviews([]);
      setReplySetting('EVERYONE');
      setIsPosting(false);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
  };

  if (!user) {
    return (
      <div className="px-4 py-3 border-b border-border text-[14px] text-text-muted">
        <Link href="/login" className="text-primary hover:underline">Sign in</Link> to post on Bulletin.
      </div>
    );
  }

  const ReplyIcon = replySetting === 'EVERYONE' ? Globe : replySetting === 'FOLLOWERS' ? UserCheck : AtSign;

  return (
    <div className={`px-4 py-3 flex gap-3 ${isModal ? '' : 'border-b border-border'}`}>
      <div className="flex-shrink-0">
        <Link href="/profile">
          <div className="w-10 h-10 rounded-full overflow-hidden cursor-pointer">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${user.avatarColor} flex items-center justify-center text-background/70 font-bold text-[15px]`}>
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        </Link>
      </div>

      <div className="flex-1 w-full min-w-0">
        {!isModal && replyToId && (
          <span className="text-[13px] text-text-muted mb-1 block">Replying to a post</span>
        )}
        
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handlePost(); }}
          placeholder={placeholder}
          rows={1}
          className="w-full bg-transparent text-text-main text-[18px] sm:text-[20px] placeholder-text-muted border-none outline-none resize-none mt-1 leading-[24px] mb-2 overflow-hidden"
        />

        {mediaPreviews.length > 0 && (
          <div className={`grid gap-2 mb-3 ${mediaPreviews.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {mediaPreviews.map((preview, i) => (
              <div key={i} className="relative rounded-2xl overflow-hidden border border-border aspect-video sm:aspect-auto sm:h-[280px]">
                <img src={preview} alt="Upload preview" className="w-full h-full object-cover" />
                <button 
                  onClick={() => removeMedia(i)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center hover:bg-black/80 transition text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="border-b border-border/50 pb-3 mb-2 relative">
          <button 
            onClick={() => setShowReplySettings(!showReplySettings)}
            className="flex items-center gap-1.5 text-primary text-[13px] font-bold hover:bg-primary/10 px-2 py-0.5 rounded-full transition-colors -ml-2"
          >
            <ReplyIcon className="w-4 h-4" />
            <span>
              {replySetting === 'EVERYONE' ? 'Everyone can reply' : 
               replySetting === 'FOLLOWERS' ? 'People you follow can reply' : 
               'Only people you mention can reply'}
            </span>
          </button>
          
          {showReplySettings && (
            <div className="absolute top-full left-0 mt-1 w-[260px] bg-background border border-border rounded-xl shadow-[0_0_15px_rgba(0,0,0,0.1)] overflow-hidden z-50 py-2">
              <div className="px-4 py-2 text-[15px] font-bold text-text-main border-b border-border mb-1">Who can reply?</div>
              <p className="px-4 text-[13px] text-text-muted mb-2">Choose who can reply to this post. Anyone mentioned can always reply.</p>
              {(['EVERYONE', 'FOLLOWERS', 'MENTIONED'] as const).map(setting => (
                <button 
                  key={setting}
                  onClick={() => { setReplySetting(setting); setShowReplySettings(false); }}
                  className="w-full text-left px-4 py-3 hover:bg-secondary/50 transition-colors flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    {setting === 'EVERYONE' ? <Globe className="w-5 h-5"/> : setting === 'FOLLOWERS' ? <UserCheck className="w-5 h-5"/> : <AtSign className="w-5 h-5"/>}
                  </div>
                  <span className="text-[15px] text-text-main font-medium">
                    {setting === 'EVERYONE' ? 'Everyone' : setting === 'FOLLOWERS' ? 'People you follow' : 'Only people you mention'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-0.5 text-primary">
            <input type="file" ref={fileInputRef} hidden multiple accept="image/*,video/*" onChange={handleMediaUpload} />
            <button onClick={() => fileInputRef.current?.click()} className="p-2 rounded-full hover:bg-primary/10 transition-colors" title="Media">
              <ImagePlus className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-full hover:bg-primary/10 transition-colors" title="GIF">
              <Film className="w-5 h-5" />
            </button>
            <button className="hidden sm:block p-2 rounded-full hover:bg-primary/10 transition-colors" title="Poll">
              <BarChart2 className="w-5 h-5" />
            </button>
            <div className="relative">
              <button 
                onClick={() => setShowEmojiPicker(!showEmojiPicker)} 
                className={`p-2 rounded-full hover:bg-primary/10 transition-colors ${showEmojiPicker ? 'text-primary bg-primary/10' : ''}`} 
                title="Emoji"
              >
                <Smile className="w-5 h-5" />
              </button>
              
              {showEmojiPicker && (
                <div className="absolute bottom-full left-0 mb-2 w-[220px] bg-background/95 border border-border/80 backdrop-blur-md rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.2)] p-2.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
                  <div className="grid grid-cols-6 gap-1">
                    {EMOJIS.map(emoji => (
                      <button
                        key={emoji}
                        onClick={() => {
                          setContent(prev => prev + emoji);
                          if (textareaRef.current) textareaRef.current.focus();
                        }}
                        className="w-7 h-7 flex items-center justify-center text-[16px] hover:bg-secondary rounded transition-colors cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button className="hidden sm:block p-2 rounded-full hover:bg-primary/10 transition-colors" title="Schedule">
              <CalendarClock className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {content.length > 0 && (
              <>
                <span className={`text-[13px] ${isOverLimit ? 'text-rose-500 font-bold' : remaining <= 20 ? 'text-yellow-500' : 'text-text-muted'}`}>
                  {remaining}
                </span>
                <div className="w-[1px] h-6 bg-border"></div>
              </>
            )}
            <button
              onClick={handlePost}
              disabled={(!content.trim() && mediaFiles.length === 0) || isOverLimit || isPosting}
              className="bg-primary text-background font-bold text-[15px] px-5 py-1.5 rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex items-center gap-1.5"
            >
              {isPosting && <Loader2 className="w-4 h-4 animate-spin" />}
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
