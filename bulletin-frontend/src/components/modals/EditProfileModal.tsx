"use client";

import { useState, useRef, useEffect } from 'react';
import { X, Camera, Loader2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useAuth } from '@/context/AuthContext';
import { usersApi } from '@/services/api';

interface EditProfileModalProps {
  onClose: () => void;
  onSave?: () => void;
}

export default function EditProfileModal({ onClose, onSave }: EditProfileModalProps) {
  const { user, updateUser } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form states
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [website, setWebsite] = useState(user?.website || '');

  // Mocking image states
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl || null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(user?.bannerUrl || null);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (!mounted || !user) return null;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updatedData = { name, bio, location, website, avatarUrl, bannerUrl };
      await usersApi.updateProfile(user.id, updatedData);
      
      // Update global context
      if (updateUser) {
        updateUser(updatedData);
      }
      
      onSave?.();
      onClose();
    } catch (error) {
      console.warn('Failed to update profile via API, applying changes locally:', error);
      const updatedData = { name, bio, location, website, avatarUrl, bannerUrl };
      if (updateUser) {
        updateUser(updatedData);
      }
      onSave?.();
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      if (type === 'avatar') setAvatarUrl(url);
      else setBannerUrl(url);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4">
      <div className="bg-background w-full h-full sm:h-auto sm:max-w-[600px] sm:max-h-[90vh] sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/50 sticky top-0 bg-background/90 backdrop-blur-md z-20">
          <div className="flex items-center gap-6">
            <button 
              onClick={onClose}
              className="p-2 -ml-2 rounded-full hover:bg-secondary/50 transition-colors"
            >
              <X className="w-5 h-5 text-text-main" />
            </button>
            <span className="font-bold text-[18px]">Edit profile</span>
          </div>
          <button 
            onClick={handleSave}
            disabled={!name.trim() || isSaving}
            className="bg-text-main text-background font-bold text-[14px] px-4 py-1.5 rounded-full disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-8">
          
          {/* Banner */}
          <div className="relative w-full h-[200px] bg-secondary flex items-center justify-center">
            {bannerUrl && <img src={bannerUrl} alt="Banner" className="w-full h-full object-cover absolute inset-0" />}
            <div className="absolute inset-0 bg-black/30"></div>
            <div className="flex items-center gap-4 relative z-10">
              <button 
                onClick={() => bannerInputRef.current?.click()}
                className="w-11 h-11 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-colors text-white backdrop-blur-md"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>
            <input type="file" ref={bannerInputRef} hidden accept="image/*" onChange={(e) => handleImageChange(e, 'banner')} />
          </div>

          {/* Avatar */}
          <div className="px-4 relative">
            <div className="relative w-[112px] h-[112px] rounded-full border-4 border-background bg-gradient-to-br from-secondary to-border -mt-[56px] z-10 flex items-center justify-center overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${user.avatarColor} flex items-center justify-center text-[40px] font-bold text-background/60`}>
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <button 
                  onClick={() => avatarInputRef.current?.click()}
                  className="w-11 h-11 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-colors text-white backdrop-blur-md"
                >
                  <Camera className="w-5 h-5" />
                </button>
              </div>
            </div>
            <input type="file" ref={avatarInputRef} hidden accept="image/*" onChange={(e) => handleImageChange(e, 'avatar')} />
          </div>

          {/* Form Fields */}
          <div className="px-4 mt-6 flex flex-col gap-5">
            {/* Name Input */}
            <div className="relative border border-border rounded-md px-3 py-1.5 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
              <label className="text-[13px] text-text-muted block">Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                maxLength={50}
                className="w-full bg-transparent text-text-main text-[15px] outline-none"
              />
            </div>

            {/* Bio Input */}
            <div className="relative border border-border rounded-md px-3 py-1.5 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
              <label className="text-[13px] text-text-muted block">Bio</label>
              <textarea 
                value={bio} 
                onChange={(e) => setBio(e.target.value)}
                maxLength={160}
                rows={3}
                className="w-full bg-transparent text-text-main text-[15px] outline-none resize-none"
              />
            </div>

            {/* Location Input */}
            <div className="relative border border-border rounded-md px-3 py-1.5 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
              <label className="text-[13px] text-text-muted block">Location</label>
              <input 
                type="text" 
                value={location} 
                onChange={(e) => setLocation(e.target.value)}
                maxLength={30}
                className="w-full bg-transparent text-text-main text-[15px] outline-none"
              />
            </div>

            {/* Website Input */}
            <div className="relative border border-border rounded-md px-3 py-1.5 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
              <label className="text-[13px] text-text-muted block">Website</label>
              <input 
                type="text" 
                value={website} 
                onChange={(e) => setWebsite(e.target.value)}
                maxLength={100}
                className="w-full bg-transparent text-text-main text-[15px] outline-none"
              />
            </div>
          </div>

        </div>
      </div>
    </div>,
    document.body
  );
}
