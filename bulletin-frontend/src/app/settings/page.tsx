"use client";

import { ChevronRight, User, Shield, Palette, Bell, Globe, Lock, HelpCircle, LogOut, ArrowLeft, Loader2, CheckCircle2, Moon, Sun, ChevronDown } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useRouter } from 'next/navigation';
import { usersApi } from '@/services/api';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June', 
  'July', 'August', 'September', 'October', 'November', 'December'
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
const days = Array.from({ length: 31 }, (_, i) => i + 1);

const CustomSelect = ({ value, onChange, options, placeholder, className = "flex-1" }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((o: any) => String(o.value) === String(value));

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between bg-transparent border rounded-lg px-4 py-3.5 text-[15px] outline-none transition-colors text-left ${isOpen ? 'border-primary' : 'border-border'}`}
      >
        <span className={value ? "text-text-main truncate" : "text-text-muted"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-text-muted transition-transform flex-shrink-0 ml-2 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 max-h-[250px] overflow-y-auto bg-background border border-border rounded-lg shadow-lg py-1">
          {options.map((opt: any) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(String(opt.value)); setIsOpen(false); }}
              className={`w-full text-left px-4 py-2.5 text-[15px] transition-colors hover:bg-secondary/50 ${String(value) === String(opt.value) ? 'bg-primary/10 text-primary font-bold' : 'text-text-main'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const settingsSections = [
  {
    title: 'Account',
    items: [
      { id: 'account', icon: User, label: 'Your Account', description: 'See info about your account or update your profile.' },
      { id: 'security', icon: Shield, label: 'Security and Access', description: 'Manage your account security and connected apps.' },
      { id: 'privacy', icon: Lock, label: 'Privacy and Safety', description: 'Manage what info you share and see on Bulletin.' },
    ]
  },
  {
    title: 'Preferences',
    items: [
      { id: 'notifications', icon: Bell, label: 'Notifications', description: 'Select the kinds of notifications you want to receive.' },
      { id: 'display', icon: Palette, label: 'Display', description: 'Manage your font size, color, and background.' },
      { id: 'languages', icon: Globe, label: 'Languages', description: 'Manage which languages are used for your Bulletin experience.' },
    ]
  },
  {
    title: 'Support',
    items: [
      { id: 'help', icon: HelpCircle, label: 'Help Center', description: 'Resolve issues and find answers.' },
    ]
  },
];

function AccountSettings({ onSaveSuccess }: { onSaveSuccess: () => void }) {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [website, setWebsite] = useState(user?.website || '');
  const [gender, setGender] = useState(user?.gender || '');

  const [y, m, d] = (user?.dob || '').split('-');
  const [dobYear, setDobYear] = useState(y || '');
  const [dobMonth, setDobMonth] = useState(m ? String(parseInt(m)) : '');
  const [dobDay, setDobDay] = useState(d ? String(parseInt(d)) : '');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    setError('');
    
    try {
      const dob = (dobYear && dobMonth && dobDay) ? `${dobYear}-${dobMonth.padStart(2, '0')}-${dobDay.padStart(2, '0')}` : undefined;
      const updatedUser = await usersApi.updateProfile(user.id, { name, bio, location, website, gender, dob });
      updateUser(updatedUser);
      onSaveSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-extrabold mb-6 text-text-main">Account Information</h2>
      <form onSubmit={handleSave} className="space-y-6 max-w-md">
        <div>
          <label className="text-[13px] text-text-muted block mb-1">Full Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
            className="w-full bg-transparent border border-border focus:border-primary rounded px-3 py-2.5 text-[15px] outline-none transition-colors"
          />
        </div>
        
        <div>
          <label className="text-[13px] text-text-muted block mb-1">Date of Birth</label>
          <div className="flex gap-3">
            <CustomSelect 
              value={dobMonth} onChange={setDobMonth} placeholder="Month" className="flex-[2]"
              options={MONTHS.map((m, i) => ({ label: m, value: i + 1 }))} 
            />
            <CustomSelect 
              value={dobDay} onChange={setDobDay} placeholder="Day" className="flex-1"
              options={days.map(d => ({ label: d, value: d }))} 
            />
            <CustomSelect 
              value={dobYear} onChange={setDobYear} placeholder="Year" className="flex-[1.5]"
              options={years.map(y => ({ label: y, value: y }))} 
            />
          </div>
        </div>

        <div>
          <label className="text-[13px] text-text-muted block mb-1">Gender</label>
          <CustomSelect 
            value={gender} onChange={setGender} placeholder="Select gender" className="w-full"
            options={[
              { label: 'Male', value: 'male' },
              { label: 'Female', value: 'female' },
              { label: 'Other', value: 'other' },
              { label: 'Prefer not to say', value: 'prefer_not_to_say' }
            ]} 
          />
        </div>

        <div>
          <label className="text-[13px] text-text-muted block mb-1">Bio</label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3}
            className="w-full bg-transparent border border-border focus:border-primary rounded px-3 py-2.5 text-[15px] outline-none transition-colors resize-none"
          />
        </div>
        <div>
          <label className="text-[13px] text-text-muted block mb-1">Location</label>
          <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-transparent border border-border focus:border-primary rounded px-3 py-2.5 text-[15px] outline-none transition-colors"
          />
        </div>
        <div>
          <label className="text-[13px] text-text-muted block mb-1">Website</label>
          <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)}
            className="w-full bg-transparent border border-border focus:border-primary rounded px-3 py-2.5 text-[15px] outline-none transition-colors"
          />
        </div>

        {error && <p className="text-rose-500 text-[14px]">{error}</p>}

        <button type="submit" disabled={isSubmitting}
          className="w-full bg-primary text-background font-bold text-[15px] py-2.5 rounded-full hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Changes
        </button>
      </form>
    </div>
  );
}

function DisplaySettings() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="p-6">
      <h2 className="text-2xl font-extrabold mb-2 text-text-main">Display</h2>
      <p className="text-text-muted mb-8 text-[15px]">Manage your background and color scheme. These settings affect all the Bulletin accounts on this browser.</p>

      <div className="space-y-4 max-w-lg">
        <h3 className="font-bold text-text-main text-[15px] mb-4">Background</h3>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setTheme('light')}
            className={`flex items-center justify-center gap-3 py-4 rounded-xl border-2 transition-all ${
              theme === 'light' ? 'border-primary bg-primary/10' : 'border-border bg-white text-black hover:border-primary/50'
            }`}
          >
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${theme === 'light' ? 'border-primary' : 'border-gray-300'}`}>
              {theme === 'light' && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
            </div>
            <Sun className="w-5 h-5" />
            <span className="font-bold">Light</span>
          </button>

          <button
            onClick={() => setTheme('dark')}
            className={`flex items-center justify-center gap-3 py-4 rounded-xl border-2 transition-all ${
              theme === 'dark' ? 'border-primary bg-primary/10 text-white' : 'border-border bg-black text-white hover:border-primary/50'
            }`}
          >
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${theme === 'dark' ? 'border-primary' : 'border-gray-500'}`}>
              {theme === 'dark' && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
            </div>
            <Moon className="w-5 h-5" />
            <span className="font-bold">Jet Black</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function SecuritySettings() {
  const [message, setMessage] = useState('');

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('Password update link sent to your email.');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-extrabold mb-6 text-text-main">Security</h2>
      <form onSubmit={handlePasswordChange} className="space-y-6 max-w-md">
        <div>
          <label className="text-[13px] text-text-muted block mb-1">Current Password</label>
          <input type="password" placeholder="••••••••"
            className="w-full bg-transparent border border-border focus:border-primary rounded px-3 py-2.5 text-[15px] outline-none transition-colors"
          />
        </div>
        <div>
          <label className="text-[13px] text-text-muted block mb-1">New Password</label>
          <input type="password" placeholder="••••••••"
            className="w-full bg-transparent border border-border focus:border-primary rounded px-3 py-2.5 text-[15px] outline-none transition-colors"
          />
        </div>

        {message && <p className="text-green-500 text-[14px] flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> {message}</p>}

        <button type="submit"
          className="bg-primary text-background font-bold text-[15px] px-6 py-2.5 rounded-full hover:bg-primary/90 transition-colors">
          Update Password
        </button>
      </form>
    </div>
  );
}

export default function SettingsPage() {
  const [activeView, setActiveView] = useState('main');
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'account':
        return <AccountSettings onSaveSuccess={() => setActiveView('main')} />;
      case 'display':
        return <DisplaySettings />;
      case 'security':
        return <SecuritySettings />;
      default:
        return (
          <div className="p-12 flex flex-col items-center text-center">
            <Shield className="w-16 h-16 text-secondary mb-4" />
            <h2 className="text-xl font-bold mb-2">Under Construction</h2>
            <p className="text-text-muted">This settings panel is coming soon in a future update.</p>
          </div>
        );
    }
  };

  if (activeView !== 'main') {
    return (
      <div className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-4">
          <button onClick={() => setActiveView('main')} className="p-2 -ml-2 rounded-full hover:bg-secondary/50 transition-colors">
            <ArrowLeft className="w-5 h-5 text-text-main" />
          </button>
          <h1 className="text-xl font-bold capitalize">{activeView.replace('-', ' ')}</h1>
        </header>
        {renderActiveView()}
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border px-4 py-3">
        <h1 className="text-xl font-bold">Settings</h1>
      </header>

      <div className="p-4 space-y-6">
        {settingsSections.map((section) => (
          <div key={section.title}>
            <h2 className="text-text-muted text-[13px] font-bold uppercase tracking-wider mb-2 px-2">{section.title}</h2>
            <div className="bg-secondary/20 rounded-2xl overflow-hidden border border-border divide-y divide-border/50">
              {section.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className="w-full flex items-center gap-4 px-4 py-4 hover:bg-secondary/40 transition-colors text-left"
                >
                  <item.icon className="w-5 h-5 text-text-muted flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-text-main text-[15px]">{item.label}</p>
                    <p className="text-[13px] text-text-muted mt-0.5 truncate">{item.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-text-muted flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ))}

        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-4 py-4 bg-secondary/20 rounded-2xl border border-border hover:bg-rose-500/10 transition-colors text-rose-500 font-bold"
        >
          <LogOut className="w-5 h-5" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
}
