"use client";

import { ArrowLeft, CalendarDays, Link2, MapPin, Camera } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PostCard from '@/components/feed/PostCard';
import { useAuth } from '@/context/AuthContext';
import { getPostsByAuthor, getLikedPostsByUser, Post } from '@/lib/postStore';
import EditProfileModal from '@/components/modals/EditProfileModal';

const profileTabs = ['Posts', 'Replies', 'Media', 'Likes'] as const;
type Tab = typeof profileTabs[number];

interface ProfileHeaderProps {
  userId?: string; // undefined = own profile
}

export default function ProfileHeader({ userId }: ProfileHeaderProps) {
  const { user: loggedInUser } = useAuth();
  const router = useRouter();

  const isOwnProfile = !userId || userId === loggedInUser?.id;
  const displayUser = isOwnProfile ? loggedInUser : null; // TODO: fetch other users

  const [activeTab, setActiveTab] = useState<Tab>('Posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  useEffect(() => {
    const targetId = isOwnProfile ? loggedInUser?.id : userId;
    if (!targetId) return;

    if (activeTab === 'Posts') {
      setPosts(getPostsByAuthor(targetId));
    } else if (activeTab === 'Likes' && isOwnProfile && loggedInUser) {
      setPosts(getLikedPostsByUser(loggedInUser.id));
    } else if (activeTab === 'Media') {
      // Posts with media (future: filter by has_image)
      setPosts(getPostsByAuthor(targetId));
    } else {
      setPosts([]);
    }
  }, [activeTab, loggedInUser, isOwnProfile, userId]);

  if (!displayUser && isOwnProfile) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <p className="text-text-muted text-[15px]">You are not logged in.</p>
        <button onClick={() => router.push('/login')}
          className="bg-primary text-background font-bold px-6 py-2 rounded-full text-[14px] hover:bg-primary/90 transition-colors">
          Sign In
        </button>
      </div>
    );
  }

  const profileData = displayUser || {
    name: 'Unknown User', handle: '@unknown', bio: '', location: '',
    website: '', joinedDate: '', avatarColor: 'from-secondary to-border',
    followersCount: 0, followingCount: 0, postsCount: 0,
    avatarUrl: undefined, bannerUrl: undefined,
  };

  return (
    <div className="flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md flex items-center gap-4 px-4 py-2 border-b border-border">
        <button onClick={() => router.back()}
          className="p-1.5 rounded-full hover:bg-white/[0.08] transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-[17px] font-bold leading-tight">{profileData.name}</h1>
          <p className="text-[13px] text-text-muted">{posts.length} posts</p>
        </div>
      </header>

      {/* Banner */}
      <div className="relative w-full h-[200px] bg-secondary overflow-hidden">
        {profileData.bannerUrl && (
          <img src={profileData.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
        )}
        {isOwnProfile && (
          <button 
            onClick={() => setIsEditProfileOpen(true)}
            className="absolute bottom-3 right-3 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors z-10"
          >
            <Camera className="w-4 h-4 text-white" />
          </button>
        )}
      </div>

      {/* Profile Info */}
      <div className="px-4 relative">
        {/* Avatar */}
        <div className={`w-[134px] h-[134px] rounded-full border-4 border-background bg-gradient-to-br ${profileData.avatarColor} -mt-[67px] relative z-10 flex items-center justify-center text-[48px] font-bold text-background/60 overflow-hidden`}>
          {profileData.avatarUrl ? (
            <img src={profileData.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            profileData.name.charAt(0).toUpperCase()
          )}
        </div>

        {/* Action Button — NO Follow on own profile */}
        <div className="flex justify-end -mt-10 mb-3 gap-2">
          {isOwnProfile ? (
            <button
              onClick={() => setIsEditProfileOpen(true)}
              className="px-4 py-1.5 rounded-full font-bold text-[14px] border border-border hover:bg-white/[0.05] transition-colors"
            >
              Edit profile
            </button>
          ) : (
            <button
              onClick={() => setIsFollowing(!isFollowing)}
              className={`px-5 py-1.5 rounded-full font-bold text-[14px] transition-colors border ${
                isFollowing
                  ? 'border-border text-text-main hover:border-rose-500/50 hover:text-rose-500'
                  : 'bg-text-main text-background hover:bg-text-main/90 border-transparent'
              }`}
              onMouseEnter={(e) => { if (isFollowing) e.currentTarget.textContent = 'Unfollow'; }}
              onMouseLeave={(e) => { if (isFollowing) e.currentTarget.textContent = 'Following'; }}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        {/* Name & Handle */}
        <h2 className="text-[20px] font-extrabold leading-tight">{profileData.name}</h2>
        <p className="text-[15px] text-text-muted">{profileData.handle}</p>

        {/* Bio */}
        {profileData.bio && (
          <p className="mt-2 text-[15px] leading-[20px]">{profileData.bio}</p>
        )}

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-x-3 mt-2 text-text-muted text-[14px]">
          {profileData.location && (
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{profileData.location}</span>
          )}
          {profileData.website && (
            <span className="flex items-center gap-1">
              <Link2 className="w-4 h-4" />
              <span className="text-primary hover:underline cursor-pointer">{profileData.website}</span>
            </span>
          )}
          {profileData.joinedDate && (
            <span className="flex items-center gap-1"><CalendarDays className="w-4 h-4" />Joined {profileData.joinedDate}</span>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mt-2 text-[14px]">
          <span className="hover:underline cursor-pointer">
            <span className="font-bold">{profileData.followingCount}</span>
            <span className="text-text-muted ml-1">Following</span>
          </span>
          <span className="hover:underline cursor-pointer">
            <span className="font-bold">{profileData.followersCount}</span>
            <span className="text-text-muted ml-1">Followers</span>
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border mt-3">
        {profileTabs.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="flex-1 flex justify-center hover:bg-white/[0.03] transition-colors">
            <div className={`py-3 text-[14px] font-bold border-b-[3px] transition-colors ${
              activeTab === tab ? 'border-primary text-text-main' : 'border-transparent text-text-muted'
            }`}>
              {tab}
            </div>
          </button>
        ))}
      </div>

      {/* Posts */}
      <div>
        {posts.length === 0 ? (
          <div className="py-12 text-center text-text-muted text-[15px]">
            {activeTab === 'Likes' ? 'No liked posts yet.' :
             activeTab === 'Media' ? 'No media posts yet.' :
             activeTab === 'Replies' ? 'No replies yet.' :
             'No posts yet.'}
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>

      {/* Edit Profile Modal */}
      {isEditProfileOpen && (
        <EditProfileModal 
          onClose={() => setIsEditProfileOpen(false)} 
        />
      )}
    </div>
  );
}
