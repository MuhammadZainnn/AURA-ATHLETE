import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Shield, CheckCircle, AlertTriangle, RefreshCw, LogOut, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface EmailVerificationViewProps {
  onVerificationSuccess: () => void;
  onLogout: () => void;
}

export default function EmailVerificationView({ 
  onVerificationSuccess,
  onLogout
}: EmailVerificationViewProps) {
  const { user, sendVerification, reloadUser, guestMode } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Check verification state on load or periodically
  useEffect(() => {
    if (guestMode) {
      onVerificationSuccess();
      return;
    }

    if (user?.emailVerified) {
      onVerificationSuccess();
    }
  }, [user, guestMode]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleSendVerification = async () => {
    if (cooldown > 0) return;
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      await sendVerification();
      setInfo("A fresh security link has been dispatched.");
      setCooldown(60); // 60 seconds cooldown
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Could not transmit link. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await reloadUser();
      if (user?.emailVerified) {
        onVerificationSuccess();
      } else {
        setError("Account still unverified. Please tap the link in your email first.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Reload failed. Verify network connectivity.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full h-full bg-brand-bg flex flex-col justify-between p-6 overflow-y-auto no-scrollbar">
      {/* Brand Header */}
      <div className="w-full flex flex-col items-center gap-2 mt-8 z-10">
        <div className="relative bg-brand-secondary p-3.5 rounded-2xl border border-brand-primary/10 flex items-center justify-center shadow-lg shadow-black/20">
          <Mail className="w-8 h-8 text-brand-primary animate-pulse" />
        </div>
        <h1 className="font-display font-black tracking-widest text-2xl text-white uppercase mt-2">
          AURA INTEGRITY
        </h1>
        <p className="text-xs text-brand-muted tracking-wide font-mono uppercase">
          Identity Verification Gate
        </p>
      </div>

      <div className="w-full flex flex-col gap-6 z-10 my-auto">
        <div className="flex flex-col gap-2 bg-brand-secondary/40 border border-white/5 p-6 rounded-2xl text-center">
          <div className="flex justify-center mb-2">
            <AlertTriangle className="w-10 h-10 text-brand-primary" />
          </div>
          <h2 className="font-display text-lg font-bold text-white uppercase">
            Verification Required
          </h2>
          <p className="text-xs text-brand-muted leading-relaxed">
            A security verification link was sent to <strong className="text-white font-mono">{user?.email}</strong>. You must authorize this coordinate to unlock biometric logging dashboards.
          </p>

          {info && (
            <div className="bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs p-3 rounded-xl mt-3">
              {info}
            </div>
          )}

          {error && (
            <div className="bg-red-950/40 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl mt-3">
              {error}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-col gap-3">
          {/* Refresh Check */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleRefresh}
            disabled={loading}
            className="w-full bg-brand-primary text-brand-bg font-display font-extrabold text-xs tracking-wider uppercase py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/10 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Check verification status</span>
          </motion.button>

          {/* Resend button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleSendVerification}
            disabled={loading || cooldown > 0}
            className="w-full bg-brand-secondary border border-white/5 text-white font-mono text-xs uppercase py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4 text-brand-primary" />
            <span>{cooldown > 0 ? `Resend Link in ${cooldown}s` : 'Resend Security Link'}</span>
          </motion.button>
        </div>
      </div>

      {/* Logout cancel button */}
      <div className="w-full flex justify-center pb-4 z-10">
        <button 
          onClick={onLogout}
          className="flex items-center gap-2 text-xs font-mono tracking-widest text-brand-muted hover:text-white uppercase cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-brand-primary" />
          <span>Exit Session</span>
        </button>
      </div>
    </div>
  );
}
