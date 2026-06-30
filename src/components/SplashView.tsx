import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Shield, ChevronRight } from 'lucide-react';

interface SplashViewProps {
  onStart: () => void;
}

export default function SplashView({ onStart }: SplashViewProps) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-brand-bg select-none flex flex-col justify-between p-6">
      {/* Immersive Dark Athlete Background with Parallax and Shimmer */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80" 
          alt="Athlete" 
          className="w-full h-full object-cover object-center opacity-45 scale-105"
          referrerPolicy="no-referrer"
        />
        {/* Dark Luxury Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-bg via-brand-bg/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-bg/70 via-transparent to-brand-bg/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-bg/50 via-transparent to-brand-bg/20" />
        
        {/* Subtle Background Glowing Orbs */}
        <div className="absolute top-[25%] left-[-10%] w-[180px] h-[180px] rounded-full bg-brand-primary/10 blur-[80px]" />
        <div className="absolute bottom-[20%] right-[-15%] w-[250px] h-[250px] rounded-full bg-brand-primary/15 blur-[100px]" />
      </div>

      {/* App Logo & Brand Header */}
      <div className="relative z-10 w-full flex items-center justify-between pt-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-brand-primary/30 blur-sm animate-pulse" />
            <div className="relative bg-brand-secondary p-2 rounded-xl border border-brand-primary/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-brand-primary" />
            </div>
          </div>
          <div>
            <span className="font-display font-black tracking-widest text-lg text-white">AURA</span>
            <span className="text-brand-primary text-xs font-mono ml-1">v1.2</span>
          </div>
        </div>
        
        {/* Sports Brand Badge */}
        <div className="glass-card px-3 py-1 rounded-full flex items-center gap-1.5 border border-white/10">
          <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-ping" />
          <span className="text-[10px] font-mono tracking-wider text-brand-muted uppercase">LABS</span>
        </div>
      </div>

      {/* Bottom Content Container */}
      <div className="relative z-10 w-full mb-6 flex flex-col gap-6">
        
        {/* Visual Cue - Performance Brand Tag */}
        <div className="flex items-center gap-2">
          <div className="h-[1px] w-8 bg-brand-primary" />
          <span className="text-brand-primary font-mono text-[11px] tracking-widest uppercase font-semibold">
            HIGH-PERFORMANCE SYSTEM
          </span>
        </div>

        {/* Headings */}
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.05] uppercase">
            Protect Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-brand-primary">
              Health Companion
            </span>
          </h1>
          <p className="text-sm text-brand-muted font-light leading-relaxed max-w-[90%]">
            Elevate your fitness journey with AI-powered health tracking.
          </p>
        </div>

        {/* Action Button */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onStart}
          className="w-full relative group overflow-hidden bg-brand-primary text-brand-bg hover:bg-brand-primary/90 font-display font-extrabold text-sm tracking-wider uppercase py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-brand-primary/20 cursor-pointer"
        >
          {/* Inner Button Shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
          
          <span>Get Started</span>
          <ChevronRight className="w-5 h-5 stroke-[2.5]" />
        </motion.button>

        {/* Elite Quality Assurance */}
        <div className="flex items-center justify-between text-[10px] font-mono text-brand-muted/60 border-t border-white/5 pt-4">
          <span>SECURE BIOMETRIC LINK</span>
          <span>APPLE HEALTH & GOOGLE FIT DIRECT</span>
        </div>
      </div>
    </div>
  );
}
