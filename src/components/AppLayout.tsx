import React from 'react';
import { Home as HomeIcon, Dumbbell, Activity, User, Cpu, Shield, LogOut, ChevronRight } from 'lucide-react';
import { UserProfile } from '../types';

interface AppLayoutProps {
  children: React.ReactNode;
  userProfile: UserProfile | null;
  isLoggedIn: boolean;
  currentTab: string;
  onNavigate: (tab: string) => void;
  onOpenAiCoach: () => void;
  onLogout: () => void;
}

export default function AppLayout({
  children,
  userProfile,
  isLoggedIn,
  currentTab,
  onNavigate,
  onOpenAiCoach,
  onLogout
}: AppLayoutProps) {
  // Helpers to check active states
  const isActive = (tab: string) => currentTab === tab;

  // Calculate XP progress percentage
  const xpNeeded = userProfile ? userProfile.level * 1000 : 1000;
  const xpProgress = userProfile ? Math.min(100, Math.round((userProfile.xp / xpNeeded) * 100)) : 0;

  return (
    <div className="min-h-screen w-full bg-brand-bg text-white flex overflow-hidden font-sans relative">
      {/* Dynamic Background Luxury Atmospheric Orbs */}
      <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full bg-brand-primary/5 blur-[130px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[10%] w-[600px] h-[600px] rounded-full bg-brand-primary/3 blur-[150px] pointer-events-none z-0" />

      {/* DESKTOP LEFT SIDEBAR: Hidden on mobile, visible on md and up */}
      {isLoggedIn && userProfile && (
        <aside className="hidden md:flex flex-col w-64 lg:w-72 shrink-0 border-r border-white/5 bg-brand-secondary/50 backdrop-blur-md h-screen justify-between p-6 z-20 relative">
          
          <div className="flex flex-col gap-8">
            {/* Brand Header */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute -inset-1 rounded-full bg-brand-primary/20 blur-sm" />
                <div className="relative bg-brand-secondary p-2 rounded-xl border border-brand-primary/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-brand-primary" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-display font-black tracking-widest text-base text-white uppercase leading-none">
                  AURA ATHLETE
                </span>
                <span className="text-[9px] font-mono tracking-wider text-brand-muted uppercase mt-0.5">
                  Biometrics System
                </span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex flex-col gap-1.5">
              <button
                onClick={() => onNavigate('home')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-display font-bold text-xs uppercase tracking-wider transition-all select-none cursor-pointer ${
                  isActive('home')
                    ? 'bg-brand-primary text-brand-bg shadow-lg shadow-brand-primary/10'
                    : 'text-brand-muted hover:bg-white/5 hover:text-white'
                }`}
              >
                <HomeIcon className="w-4 h-4" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => onNavigate('workout')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-display font-bold text-xs uppercase tracking-wider transition-all select-none cursor-pointer ${
                  isActive('workout')
                    ? 'bg-brand-primary text-brand-bg shadow-lg shadow-brand-primary/10'
                    : 'text-brand-muted hover:bg-white/5 hover:text-white'
                }`}
              >
                <Dumbbell className="w-4 h-4" />
                <span>Workout</span>
              </button>

              <button
                onClick={() => onNavigate('stats')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-display font-bold text-xs uppercase tracking-wider transition-all select-none cursor-pointer ${
                  isActive('stats')
                    ? 'bg-brand-primary text-brand-bg shadow-lg shadow-brand-primary/10'
                    : 'text-brand-muted hover:bg-white/5 hover:text-white'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span>Biometric Stats</span>
              </button>

              <button
                onClick={() => onNavigate('profile')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-display font-bold text-xs uppercase tracking-wider transition-all select-none cursor-pointer ${
                  isActive('profile')
                    ? 'bg-brand-primary text-brand-bg shadow-lg shadow-brand-primary/10'
                    : 'text-brand-muted hover:bg-white/5 hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />
                <span>My Profile</span>
              </button>
            </nav>

            {/* AI Coach Premium Sidebar Widget */}
            <div className="bg-brand-secondary/40 border border-white/5 rounded-2xl p-4 flex flex-col gap-3 mt-4">
              <div className="flex items-center gap-2">
                <div className="bg-brand-primary/10 p-1.5 rounded-lg border border-brand-primary/20 text-brand-primary">
                  <Cpu className="w-4 h-4 animate-pulse" />
                </div>
                <span className="font-display font-black text-xs text-white uppercase tracking-wider">AURA AI COACH</span>
              </div>
              <p className="text-[10px] text-brand-muted leading-relaxed font-light">
                Need real-time biometrics evaluation or a personalized custom meal setup? Consult the AI coach now.
              </p>
              <button
                onClick={onOpenAiCoach}
                className="w-full bg-brand-primary text-brand-bg hover:scale-[1.02] active:scale-[0.98] font-display font-extrabold text-[10px] tracking-wider uppercase py-2.5 rounded-xl flex items-center justify-center gap-1 transition-all shadow-md cursor-pointer mt-1"
              >
                <span>Consult Coach</span>
                <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* User Profile Block & Sign out */}
          <div className="flex flex-col gap-4 border-t border-white/5 pt-5">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute -inset-0.5 bg-brand-primary rounded-full blur-[1px] opacity-50" />
                <div className="relative w-10 h-10 rounded-full bg-brand-secondary border border-brand-primary/30 flex items-center justify-center font-display font-black text-brand-primary text-xs">
                  {userProfile.name.slice(0, 2).toUpperCase()}
                </div>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-display font-bold text-xs text-white truncate">{userProfile.name}</span>
                <span className="text-[9px] font-mono text-brand-primary uppercase">LEVEL {userProfile.level} ATHLETE</span>
              </div>
            </div>

            {/* XP progress bar in sidebar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[8px] font-mono text-brand-muted uppercase">
                <span>XP Progress</span>
                <span>{userProfile.xp} / {xpNeeded}</span>
              </div>
              <div className="w-full h-1.5 bg-brand-bg rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-brand-primary rounded-full transition-all duration-500" 
                  style={{ width: `${xpProgress}%` }}
                />
              </div>
            </div>

            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-white/5 hover:border-red-500/20 text-brand-muted hover:text-red-400 font-mono text-[10px] uppercase transition-all select-none cursor-pointer mt-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Suspend Session</span>
            </button>
          </div>

        </aside>
      )}

      {/* MAIN VIEWPORT FRAME */}
      <main className="flex-1 h-screen flex flex-col relative overflow-hidden z-10 bg-brand-bg w-full">
        {/* Main Content Area */}
        <div className="flex-1 w-full h-full overflow-y-auto no-scrollbar relative flex flex-col">
          {/* Centered Desktop Layout Restrictor */}
          <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col h-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
