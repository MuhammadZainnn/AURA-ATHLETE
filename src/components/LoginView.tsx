import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, Shield, Eye, EyeOff, AlertCircle, ChevronRight, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginViewProps {
  onNavigateToRegister: () => void;
  onNavigateToForgotPassword: () => void;
  onLoginSuccess: () => void;
}

export default function LoginView({ 
  onNavigateToRegister, 
  onNavigateToForgotPassword, 
  onLoginSuccess 
}: LoginViewProps) {
  const { signIn, setGuestUser } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all security fields.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await signIn(email, password);
      onLoginSuccess();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError("Invalid email or security passcode. Please verify credentials.");
      } else if (err.code === 'auth/too-many-requests') {
        setError("Account temporarily locked due to many attempts. Try again later.");
      } else {
        setError(err.message || "Authentication system failure. Try offline mode.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestEntry = () => {
    setGuestUser();
    onLoginSuccess();
  };

  return (
    <div className="relative w-full h-full bg-brand-bg flex flex-col justify-between p-6 overflow-y-auto no-scrollbar">
      {/* Background Orbs */}
      <div className="absolute top-[10%] right-[-20%] w-[200px] h-[200px] rounded-full bg-brand-primary/5 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[-20%] w-[200px] h-[200px] rounded-full bg-brand-primary/5 blur-[80px] pointer-events-none" />

      {/* Brand Header */}
      <div className="w-full flex flex-col items-center gap-2 mt-8 z-10">
        <div className="relative bg-brand-secondary p-3.5 rounded-2xl border border-brand-primary/10 flex items-center justify-center shadow-lg shadow-black/20">
          <Shield className="w-8 h-8 text-brand-primary" />
        </div>
        <h1 className="font-display font-black tracking-widest text-2xl text-white uppercase mt-2">
          AURA ATHLETE
        </h1>
        <p className="text-xs text-brand-muted tracking-wide font-mono uppercase">
          Biometrics Security Gateway
        </p>
      </div>

      {/* Main LoginForm Form */}
      <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5 z-10 mt-6">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-xl font-bold text-white uppercase">
            Sign In
          </h2>
          <p className="text-xs text-brand-muted font-light">
            Enter your certified email and secret security passcode.
          </p>
        </div>

        {/* Error Callout */}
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
            Email Identity
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-muted/50">
              <Mail className="w-4.5 h-4.5" />
            </div>
            <input 
              type="email" 
              required
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="athlete@aurastudios.com"
              className="w-full bg-brand-secondary border border-white/5 focus:border-brand-primary/30 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-brand-muted/30 outline-none transition-all font-mono"
            />
          </div>
        </div>

        {/* Passcode Field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono tracking-widest text-brand-muted uppercase font-bold">
              Access Passcode
            </label>
            <button 
              type="button"
              onClick={onNavigateToForgotPassword}
              className="text-[10px] font-mono tracking-wider text-brand-primary uppercase hover:underline cursor-pointer"
            >
              Forgot?
            </button>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-muted/50">
              <Lock className="w-4.5 h-4.5" />
            </div>
            <input 
              type={showPassword ? "text" : "password"} 
              required
              disabled={loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-brand-secondary border border-white/5 focus:border-brand-primary/30 rounded-xl py-3.5 pl-11 pr-11 text-sm text-white placeholder-brand-muted/30 outline-none transition-all font-mono"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-brand-muted/40 hover:text-brand-primary cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>

        {/* Sign In Button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="submit"
          disabled={loading}
          className="w-full relative group overflow-hidden bg-brand-primary text-brand-bg font-display font-extrabold text-sm tracking-wider uppercase py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-brand-primary/10 disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-brand-bg border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span>Authenticate Session</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </>
          )}
        </motion.button>
      </form>

      {/* Alternative Gateways & Register Footer */}
      <div className="w-full flex flex-col items-center gap-6 mt-8 mb-4 z-10">
        <div className="flex items-center gap-3 w-full">
          <div className="h-[1px] bg-white/5 flex-1" />
          <span className="text-[9px] font-mono text-brand-muted/40 uppercase tracking-widest">
            or connect offline
          </span>
          <div className="h-[1px] bg-white/5 flex-1" />
        </div>

        {/* Guest / Demo Mode Button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleGuestEntry}
          className="w-full bg-brand-secondary hover:bg-brand-secondary/80 border border-white/5 rounded-xl py-3.5 flex items-center justify-center gap-2 text-white font-mono text-xs uppercase cursor-pointer"
        >
          <User className="w-4 h-4 text-brand-primary" />
          <span>Enter as Guest (Demo Mode)</span>
        </motion.button>

        <p className="text-xs text-brand-muted">
          New athlete to AURA?{' '}
          <button 
            type="button"
            onClick={onNavigateToRegister}
            className="text-brand-primary font-bold hover:underline cursor-pointer"
          >
            Create Security Key
          </button>
        </p>
      </div>
    </div>
  );
}
