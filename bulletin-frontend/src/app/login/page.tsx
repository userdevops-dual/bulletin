"use client";

import { Feather, Eye, EyeOff, CheckCircle2, XCircle, Loader2, ChevronDown } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { authApi, usersApi } from '@/services/api';

const INTEREST_CATEGORIES = [
  'News', 'Finance', 'Technology', 'Sports', 'Music', 'Gaming', 
  'Entertainment', 'Art & Culture', 'Politics', 'Science', 'Fashion', 'Travel',
  'Food', 'Business', 'Education', 'Health & Fitness'
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June', 
  'July', 'August', 'September', 'October', 'November', 'December'
];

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
        className={`w-full flex items-center justify-between bg-transparent border rounded-lg px-4 py-3.5 text-[17px] outline-none transition-colors text-left ${isOpen ? 'border-primary' : 'border-border'}`}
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

export default function LoginPage() {
  const { login, isLoggedIn, user, updateUser } = useAuth();
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Step 1
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2
  const [name, setName] = useState('');
  const [dobMonth, setDobMonth] = useState('');
  const [dobDay, setDobDay] = useState('');
  const [dobYear, setDobYear] = useState('');
  const [gender, setGender] = useState('');

  // Step 3
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  // Username availability check
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const usernameTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Only redirect automatically if they are logging in, or if they reload the page and are already logged in
    if (isLoggedIn && !isSignUp && step === 1) router.replace('/');
  }, [isLoggedIn, isSignUp, step, router]);

  const handleUsernameChange = (val: string) => {
    setUsername(val);
    if (!val) { setUsernameStatus('idle'); return; }
    if (val.length < 3 || !/^[a-zA-Z0-9_]+$/.test(val)) {
      setUsernameStatus('invalid');
      return;
    }
    setUsernameStatus('checking');
    if (usernameTimer.current) clearTimeout(usernameTimer.current);
    usernameTimer.current = setTimeout(async () => {
      try {
        const data = await authApi.checkUsername(val) as any;
        setUsernameStatus(data.available ? 'available' : 'taken');
      } catch {
        setUsernameStatus('idle');
      }
    }, 500);
  };

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isSignUp) {
      if (usernameStatus !== 'available') { setError('Please choose a valid, available username.'); return; }
      if (!email || !password) { setError('All fields required.'); return; }
      if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
      
      setIsSubmitting(true);
      try {
        const data = await authApi.register({ username, email, password }) as any;
        login(data.token, data.user);
        setStep(2);
      } catch (err: any) {
        setError(err.message || 'Registration failed');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Login
      setIsSubmitting(true);
      try {
        const data = await authApi.login({ email, password }) as any;
        login(data.token, data.user);
        router.replace('/');
      } catch (err: any) {
        setError(err.message || 'Login failed');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Full name is required.'); return; }
    if (!dobMonth || !dobDay || !dobYear) { setError('Please provide your full date of birth.'); return; }
    if (!gender) { setError('Please select a gender.'); return; }
    setError('');
    setStep(3);
  };

  const handleStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { setError('Session expired. Please log in again.'); return; }

    setIsSubmitting(true);
    setError('');
    try {
      const dob = `${dobYear}-${dobMonth.padStart(2, '0')}-${dobDay.padStart(2, '0')}`;
      const interests = selectedInterests.join(',');
      const updatedUser = await usersApi.updateProfile(user.id, { name, dob, gender, interests });
      updateUser(updatedUser);
      router.replace('/');
    } catch (err: any) {
      setError(err.message || 'Profile update failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(prev => prev.filter(i => i !== interest));
    } else {
      if (selectedInterests.length >= 5) {
        setError('You can select up to 5 interests.');
        return;
      }
      setError('');
      setSelectedInterests(prev => [...prev, interest]);
    }
  };

  const UsernameIcon = () => {
    if (usernameStatus === 'checking') return <Loader2 className="w-4 h-4 text-text-muted animate-spin" />;
    if (usernameStatus === 'available') return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    if (usernameStatus === 'taken' || usernameStatus === 'invalid') return <XCircle className="w-4 h-4 text-rose-500" />;
    return null;
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="min-h-screen flex w-full overflow-hidden bg-background">
      {/* Left — Branding panel */}
      <div 
        className={`hidden lg:flex flex-col justify-center items-center bg-secondary/30 border-r border-border transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          step === 1 ? 'w-1/2 p-12 opacity-100 translate-x-0' : 'w-0 p-0 opacity-0 -translate-x-[20vw] border-transparent'
        }`}
      >
        <div className="w-full max-w-sm flex flex-col items-center whitespace-nowrap">
          <Feather className="w-16 h-16 text-primary mb-8" strokeWidth={1.5} />
          <h1 className="text-[42px] font-extrabold leading-tight text-text-main text-center">
            Happening now.
          </h1>
          <p className="text-text-muted text-[17px] mt-4 text-center">
            Join Bulletin. The premium, intelligent social network.
          </p>
        </div>
      </div>

      {/* Right — Auth form */}
      <div 
        className={`flex flex-col justify-center py-12 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          step === 1 ? 'w-full lg:w-1/2 px-8' : 'w-full px-4 lg:px-12'
        }`}
      >
        <div 
          className={`w-full mx-auto transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            step === 1 ? 'max-w-[440px]' : 'max-w-[640px]'
          }`}
        >
          {step === 1 && <Feather className="w-8 h-8 text-primary mb-8 lg:hidden" />}

          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-[28px] font-extrabold mb-6">
                {isSignUp ? 'Create your account' : 'Sign in to Bulletin'}
              </h2>

              <form onSubmit={handleStep1} className="space-y-4">
                {isSignUp && (
                  <div>
                    <label className="text-[13px] text-text-muted block mb-1">Username</label>
                    <div className="relative">
                      <input
                        type="text" value={username}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        placeholder="yourname"
                        className="w-full bg-transparent border border-border focus:border-primary rounded px-3 py-2.5 pr-10 text-[15px] placeholder-text-muted outline-none transition-colors"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2"><UsernameIcon /></span>
                    </div>
                    {usernameStatus === 'taken' && <p className="text-rose-500 text-[12px] mt-1">Username taken</p>}
                    {usernameStatus === 'available' && <p className="text-green-500 text-[12px] mt-1">✓ Available</p>}
                    {usernameStatus === 'invalid' && <p className="text-rose-500 text-[12px] mt-1">Letters, numbers, underscores only (min 3)</p>}
                  </div>
                )}

                <div>
                  <label className="text-[13px] text-text-muted block mb-1">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-transparent border border-border focus:border-primary rounded px-3 py-2.5 text-[15px] placeholder-text-muted outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[13px] text-text-muted block mb-1">Password</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={password}
                      onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                      className="w-full bg-transparent border border-border focus:border-primary rounded px-3 py-2.5 pr-10 text-[15px] placeholder-text-muted outline-none transition-colors"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && <p className="text-rose-500 text-[13px]">{error}</p>}

                <button type="submit" disabled={isSubmitting}
                  className="w-full bg-primary text-background font-bold text-[15px] py-2.5 rounded-full hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSignUp ? 'Continue' : 'Sign In'}
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-text-muted text-[13px]">or</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                <button type="button"
                  className="w-full border border-border hover:bg-white/[0.03] text-text-main font-medium text-[14px] py-2.5 rounded-full transition-colors">
                  Continue with Google
                </button>
              </form>

              <p className="text-center mt-6 text-text-muted text-[13px]">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                <button onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
                  className="text-primary ml-1 hover:underline">
                  {isSignUp ? 'Sign In' : 'Sign Up for free'}
                </button>
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in zoom-in-95 duration-500 fill-mode-both">
              <div className="flex flex-col items-center text-center mb-8">
                <Feather className="w-12 h-12 text-primary mb-6" strokeWidth={1.5} />
                <h2 className="text-[36px] font-extrabold mb-2">Set up your profile</h2>
                <p className="text-text-muted text-[18px]">Tell us a bit more about yourself.</p>
              </div>

              <form onSubmit={handleStep2} className="space-y-6">
                <div>
                  <label className="text-[15px] font-bold text-text-main block mb-2">Full Name <span className="text-rose-400">*</span></label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                    className="w-full bg-transparent border border-border focus:border-primary rounded-lg px-4 py-3.5 text-[17px] placeholder-text-muted outline-none transition-colors"
                  />
                </div>
                
                <div>
                  <label className="text-[15px] font-bold text-text-main block mb-2">Date of Birth</label>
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
                  <label className="text-[15px] font-bold text-text-main block mb-2">Gender</label>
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

                {error && <p className="text-rose-500 text-[15px] text-center">{error}</p>}

                <div className="flex flex-col sm:flex-row gap-4 pt-6">
                  <button type="button" onClick={() => router.replace('/')}
                    className="flex-1 border border-border text-text-main font-bold text-[17px] py-4 rounded-full hover:bg-white/[0.03] transition-colors">
                    Skip for now
                  </button>
                  <button type="submit"
                    className="flex-[2] bg-primary text-background font-bold text-[17px] py-4 rounded-full hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                    Next
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500 fill-mode-both">
              <div className="flex flex-col items-center text-center mb-8">
                <Feather className="w-12 h-12 text-primary mb-6" strokeWidth={1.5} />
                <h2 className="text-[36px] font-extrabold mb-2">What are you interested in?</h2>
                <p className="text-text-muted text-[18px]">Select some topics you're interested in to help personalize your Bulletin experience.</p>
              </div>

              <form onSubmit={handleStep3} className="space-y-6">
                <div className="flex flex-wrap gap-3 justify-center max-w-[500px] mx-auto">
                  {INTEREST_CATEGORIES.map(interest => {
                    const isSelected = selectedInterests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`px-5 py-3 rounded-full text-[15px] font-bold transition-all border ${
                          isSelected 
                            ? 'bg-primary text-background border-primary' 
                            : 'bg-transparent text-text-main border-border hover:border-primary/50'
                        }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>

                {error && <p className="text-rose-500 text-[15px] text-center">{error}</p>}

                <div className="flex flex-col sm:flex-row gap-4 pt-6 max-w-[500px] mx-auto">
                  <button type="button" onClick={() => router.replace('/')}
                    className="flex-1 border border-border text-text-main font-bold text-[17px] py-4 rounded-full hover:bg-white/[0.03] transition-colors">
                    Skip for now
                  </button>
                  <button type="submit" disabled={isSubmitting}
                    className="flex-[2] bg-primary text-background font-bold text-[17px] py-4 rounded-full hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                    {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
                    Complete Profile
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
