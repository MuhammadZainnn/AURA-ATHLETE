import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Shield, AlertCircle, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ForgotPasswordViewProps {
  onNavigateToLogin: () => void;
}

export default function ForgotPasswordView({ onNavigateToLogin }: ForgotPasswordViewProps) {
  const { resetPassword } = useAuth();
  
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please input your registered email coordinate.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await resetPassword(email);
      setSuccess(true);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found') {
        setError("No registered athlete matches this email identity.");
      } else if (err.code === 'auth/invalid-email') {
        setError("Malformed email layout.");
      } else {
        setError(err.message || "Passcode recovery failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full h-full bg-brand-bg flex flex-col justify-between p-6 overflow-y-auto no-scrollbar">
      {/* Brand Header */}
      <div className="w-full flex flex-col items-center gap-2 mt-8 z-10">
        <div className="relative bg-brand-secondary p-3.5 rounded-2xl border border-brand-primary/10 flex items-center justify-center shadow-lg shadow-black/20">
          <Shield className="w-8 h-8 text-brand-primary" />
        </div>
        <h1 className="font-display font-black tracking-widest text-2xl text-white uppercase mt-2">
          AURA COGNITIVE
        </h1>
        <p className="text-xs text-brand-muted tracking-wide font-mono uppercase">
          Biometrics Passcode Reset
        </p>
      </div>

      {success ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full flex flex-col items-center text-center gap-4 bg-brand-secondary/40 border border-brand-primary/10 p-6 rounded-2xl z-10 my-auto"
        >
          <div className="bg-brand-primary/10 p-3 rounded-full border border-brand-primary/20">
            <CheckCircle className="w-8 h-8 text-brand-primary" />
          </div>
          <h2 className="font-display text-lg font-bold text-white uppercase">
            Recovery Email Sent
          </h2>
          <p className="text-xs text-brand-muted leading-relaxed">
            We have transmitted a secure passcode override link to <strong className="text-white font-mono">{email}</strong>. Please check your spam or inbox folders.
          </p>
          <button
            onClick={onNavigateToLogin}
            className="text-xs font-mono tracking-widest text-brand-primary uppercase hover:underline mt-2 cursor-pointer"
          >
            Return to gateway
          </button>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5 z-10 my-auto">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <button 
                type="button"
                onClick={onNavigateToLogin}
                className="p-1 text-brand-muted hover:text-white"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="font-display text-xl font-bold text-white uppercase">
                Recover Credentials
              </h2>
            </div>
            <p className="text-xs text-brand-muted font-light ml-7">
              Provide your verified email and we will issue a secure recovery link.
            </p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2.5 bg-red-950/40 border border-red-500/20 p-3.5 rounded-xl text-red-400 text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Email Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-mono tracking-widest text-brand-muted uppercase font-bold">
              Account Email Identity
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-muted/50">
                <Mail className="w-4.5 h-4.5" />
              </div>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="athlete@aurastudios.com"
                className="w-full bg-brand-secondary border border-white/5 focus:border-brand-primary/30 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-brand-muted/30 outline-none transition-all font-mono"
              />
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary text-brand-bg font-display font-extrabold text-sm tracking-wider uppercase py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/10 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-brand-bg border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Transmit override link</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </>
            )}
          </motion.button>
        </form>
      )}

      {/* Footer Back */}
      <div className="w-full flex justify-center pb-4 z-10">
        <button 
          onClick={onNavigateToLogin}
          className="text-xs font-mono tracking-widest text-brand-primary uppercase hover:underline cursor-pointer"
        >
          Cancel and return
        </button>
      </div>
    </div>
  );
}
