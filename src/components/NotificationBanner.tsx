import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Trophy, Flame, Droplet, Heart, Cpu } from 'lucide-react';

interface NotificationBannerProps {
  notification: {
    id: string;
    title: string;
    body: string;
    type?: 'badge' | 'workout' | 'hydration' | 'streak' | 'ai' | 'general';
  } | null;
  onDismiss: () => void;
}

export default function NotificationBanner({ notification, onDismiss }: NotificationBannerProps) {
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        onDismiss();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notification, onDismiss]);

  const getIcon = () => {
    if (!notification) return <Bell className="text-brand-primary w-5 h-5" />;
    switch (notification.type) {
      case 'badge':
        return <Trophy className="text-yellow-400 w-5 h-5" />;
      case 'workout':
        return <Flame className="text-orange-500 w-5 h-5" />;
      case 'hydration':
        return <Droplet className="text-cyan-400 w-5 h-5" />;
      case 'streak':
        return <Flame className="text-brand-primary w-5 h-5 heart-pulse" />;
      case 'ai':
        return <Cpu className="text-purple-400 w-5 h-5" />;
      default:
        return <Bell className="text-brand-primary w-5 h-5" />;
    }
  };

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          onClick={onDismiss}
          className="absolute top-4 left-4 right-4 z-50 glass-card rounded-2xl p-4 flex items-start gap-3 cursor-pointer border border-brand-primary/20 shadow-lg shadow-black/80 select-none"
        >
          <div className="bg-black/50 p-2.5 rounded-xl border border-brand-primary/10 flex items-center justify-center">
            {getIcon()}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono tracking-wider text-brand-muted uppercase">AURA Biometrics</span>
              <span className="text-[10px] text-brand-muted">Now</span>
            </div>
            <h4 className="text-sm font-bold text-white tracking-tight mt-0.5">{notification.title}</h4>
            <p className="text-xs text-brand-muted mt-0.5 leading-relaxed">{notification.body}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
