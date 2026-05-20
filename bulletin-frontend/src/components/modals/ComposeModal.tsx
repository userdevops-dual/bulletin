import { X } from 'lucide-react';
import CreatePost from '../feed/CreatePost';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface ComposeModalProps {
  onClose: () => void;
}

export default function ComposeModal({ onClose }: ComposeModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 backdrop-blur-sm sm:pt-16 sm:px-4">
      <div className="bg-background w-full h-full sm:h-auto sm:max-w-[600px] sm:w-full sm:rounded-2xl shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
          <div className="flex items-center gap-6">
            <button 
              onClick={onClose}
              className="p-2 -ml-2 rounded-full hover:bg-secondary/50 transition-colors"
            >
              <X className="w-5 h-5 text-text-main" />
            </button>
            <span className="font-bold sm:hidden">Post</span>
          </div>
          <button className="text-primary font-bold text-[14px] hover:underline sm:hidden">Drafts</button>
        </div>

        {/* Composer content */}
        <div className="flex-1 overflow-y-auto">
          <CreatePost isModal={true} onPost={onClose} />
        </div>

      </div>
    </div>,
    document.body
  );
}
