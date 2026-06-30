import React, { useState, useEffect } from 'react';
import { Bell, ArrowUpRight, Flame, Droplet, Heart, Clock, Dumbbell, Calendar, Target, Activity } from 'lucide-react';
import { UserProfile, WorkoutLog, ActiveTab } from '../types';

interface DashboardViewProps {
  userProfile: UserProfile;
  workoutLogs: WorkoutLog[];
  onNavigate: (tab: ActiveTab) => void;
  onFilterCategory: (category: 'All' | 'Cardio' | 'Strength' | 'Muscle' | 'Yoga' | 'Running') => void;
  onAddNotification: (title: string, body: string, type: 'badge' | 'workout' | 'hydration' | 'streak' | 'ai' | 'general') => void;
  onOpenAiCoach: () => void;
}

const CATEGORIES: ('All' | 'Cardio' | 'Strength' | 'Muscle' | 'Yoga' | 'Running')[] = [
  'All', 'Cardio', 'Strength', 'Muscle', 'Yoga', 'Running'
];

export default function DashboardView({ 
  userProfile, 
  workoutLogs, 
  onNavigate, 
  onFilterCategory,
  onAddNotification,
  onOpenAiCoach 
}: DashboardViewProps) {
  const [greeting, setGreeting] = useState('Good Morning');
  const [synced, setSynced] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const hrs = new Date().getHours();
    if (hrs < 12) setGreeting('Good Morning');
    else if (hrs < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Compute stats for today
  const todayStr = new Date().toISOString().split('T')[0];
  const todayWorkouts = workoutLogs.filter(log => log.date === todayStr);
  const todayCalories = todayWorkouts.reduce((acc, curr) => acc + curr.calories, 0);
  const todayMinutes = todayWorkouts.reduce((acc, curr) => acc + curr.duration, 0);

  const weeklyCompletionRate = 82; // Static or dynamic percentage

  const handleCategoryClick = (cat: 'All' | 'Cardio' | 'Strength' | 'Muscle' | 'Yoga' | 'Running') => {
    onFilterCategory(cat);
    onNavigate('workout');
  };

  const handleSyncData = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setSynced(true);
      onAddNotification(
        "Biometric Synced", 
        "Connected with Apple Health. Steps, sleep, and heart rate values updated.", 
        "general"
      );
    }, 1500);
  };

  return (
    <div className="w-full h-full overflow-y-auto no-scrollbar pb-24 p-4 space-y-5 select-none">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute -inset-0.5 bg-brand-primary rounded-full blur-[2px] opacity-70" />
            <div className="relative w-11 h-11 rounded-full overflow-hidden border border-brand-primary bg-brand-secondary flex items-center justify-center font-display font-black text-brand-primary text-sm">
              ZK
            </div>
          </div>
          <div>
            <p className="text-[11px] font-mono tracking-wider text-brand-muted uppercase">{greeting},</p>
            <h2 className="text-lg font-display font-extrabold text-white tracking-tight leading-tight">{userProfile.name}</h2>
          </div>
        </div>
        
        {/* Notification bell and AI coach toggle */}
        <div className="flex items-center gap-2">
          <button 
            onClick={onOpenAiCoach}
            className="p-2.5 rounded-xl bg-brand-secondary border border-white/5 text-brand-primary relative hover:bg-brand-secondary/80 transition-all cursor-pointer"
          >
            <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-primary animate-ping" />
            <Activity className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onAddNotification("System Advisory", "Dynamic load status is fully calibrated. Heart rate live feed active.", "general")}
            className="p-2.5 rounded-xl bg-brand-secondary border border-white/5 text-brand-muted hover:text-white transition-all cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hero Card: Fitness Training */}
      <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-brand-secondary to-brand-bg border border-brand-primary/20 p-5 group">
        {/* Background Image of Athlete with luxury high contrast lighting */}
        <div className="absolute inset-0 z-0 opacity-30 group-hover:scale-105 transition-transform duration-700">
          <img 
            src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80" 
            alt="Fitness Training" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        {/* Radiant green gradient cover */}
        <div className="absolute inset-0 bg-gradient-to-tr from-brand-bg via-brand-bg/40 to-brand-primary/10 z-0" />

        <div className="relative z-10 flex justify-between items-start">
          <div className="space-y-3">
            <div className="glass-card px-3 py-1 rounded-full border border-brand-primary/20 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
              <span className="text-[9px] font-mono tracking-wider text-brand-primary uppercase">DAILY RECRUITMENT</span>
            </div>
            <h3 className="text-3xl font-display font-extrabold text-white uppercase tracking-tight leading-none mt-1">
              Fitness <br />
              Training
            </h3>
            <p className="text-xs text-brand-muted max-w-[80%] leading-relaxed font-light">
              High-performance compound programs to unlock metabolic capacity.
            </p>
          </div>
          
          {/* Floating circular arrow button */}
          <button 
            onClick={() => onNavigate('workout')}
            className="w-12 h-12 rounded-full bg-brand-primary text-brand-bg flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-lg shadow-brand-primary/20 cursor-pointer"
          >
            <ArrowUpRight className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>
        
        {/* Metric Quick Stats inside banner */}
        <div className="relative z-10 grid grid-cols-3 gap-2 border-t border-white/5 pt-4 mt-5">
          <div className="text-left">
            <span className="text-[9px] font-mono text-brand-muted uppercase block">ACTIVATION</span>
            <span className="text-xs font-display font-bold text-white uppercase">{todayMinutes} / {userProfile.dailyGoalWorkoutMinutes} MINS</span>
          </div>
          <div className="text-left">
            <span className="text-[9px] font-mono text-brand-muted uppercase block">ENERGY OUT</span>
            <span className="text-xs font-display font-bold text-white uppercase">{todayCalories} KCAL</span>
          </div>
          <div className="text-left">
            <span className="text-[9px] font-mono text-brand-muted uppercase block">STREAK</span>
            <span className="text-xs font-display font-bold text-brand-primary uppercase flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-brand-primary" /> {userProfile.streak} DAYS
            </span>
          </div>
        </div>
      </div>

      {/* Workout Categories */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs font-mono font-bold tracking-wider text-white uppercase">WORKOUT CATEGORIES</h4>
          <span className="text-[10px] font-mono text-brand-primary cursor-pointer hover:underline" onClick={() => onNavigate('workout')}>VIEW ALL</span>
        </div>
        
        {/* Horizontal scroll chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className="px-4 py-2 rounded-2xl text-xs font-display font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer select-none border-white/5 bg-brand-secondary text-brand-muted hover:border-brand-primary/30 hover:text-white"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Dashboard Grid: Hydration & AI coach quick launch */}
      <div className="grid grid-cols-2 gap-4">
        {/* AI Coaching Widget */}
        <div 
          onClick={onOpenAiCoach}
          className="rounded-[24px] bg-brand-secondary/40 border border-white/5 p-4 flex flex-col justify-between h-36 cursor-pointer hover:border-brand-primary/20 transition-all group"
        >
          <div className="flex items-start justify-between">
            <div className="bg-brand-primary/10 border border-brand-primary/20 p-2.5 rounded-xl text-brand-primary group-hover:scale-110 transition-transform">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-brand-muted group-hover:text-brand-primary transition-colors" />
          </div>
          <div>
            <h5 className="text-xs font-display font-extrabold text-white uppercase tracking-wider">AURA AI COACH</h5>
            <p className="text-[10px] text-brand-muted mt-1 leading-tight font-light">Custom programs, meal tips and real-time support.</p>
          </div>
        </div>

        {/* Dynamic Water Logger Widget */}
        <div 
          onClick={() => onNavigate('stats')}
          className="rounded-[24px] bg-brand-secondary/40 border border-white/5 p-4 flex flex-col justify-between h-36 cursor-pointer hover:border-brand-primary/20 transition-all group"
        >
          <div className="flex items-start justify-between">
            <div className="bg-cyan-500/10 border border-cyan-500/20 p-2.5 rounded-xl text-cyan-400">
              <Droplet className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-brand-muted group-hover:text-cyan-400 transition-colors" />
          </div>
          <div>
            <h5 className="text-xs font-display font-extrabold text-white uppercase tracking-wider">HYDRATION LAB</h5>
            <p className="text-[10px] text-brand-muted mt-1 leading-tight font-light">Aim for {userProfile.dailyGoalWater}ml. Quick log in Stats matrix.</p>
          </div>
        </div>
      </div>

      {/* Progress Card: White Card with Rounded Corners */}
      <div className="relative rounded-[28px] bg-white border border-slate-200 p-5 overflow-hidden flex flex-col justify-between h-48 group">
        {/* Minimal High-Contrast Athlete Image Overlay in White Card */}
        <div className="absolute right-0 bottom-0 top-0 w-1/2 opacity-25 z-0 pointer-events-none">
          <img 
            src="https://images.unsplash.com/photo-1502224562085-639556652f33?auto=format&fit=crop&w=800&q=80" 
            alt="Runner Athlete" 
            className="w-full h-full object-cover object-left"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="relative z-10">
          <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-slate-500 block mb-1">AURA PRESTIGE</span>
          <h3 className="text-2xl font-display font-black uppercase text-slate-900 tracking-tight leading-none">
            Track Progress
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-[55%] font-light">
            You achieved <span className="font-bold text-slate-900">{weeklyCompletionRate}%</span> of your custom athletic targets this week.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-slate-100 pt-4 mt-2">
          {/* Join Now / Sync trigger button */}
          <button 
            onClick={handleSyncData}
            disabled={syncing}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-xs tracking-wider uppercase transition-all select-none shadow-md cursor-pointer flex items-center gap-2"
          >
            {syncing ? (
              <span className="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white animate-spin inline-block" />
            ) : null}
            <span>{synced ? "SYNCED" : "JOIN NOW"}</span>
          </button>
          
          <div className="text-right">
            <span className="text-[9px] font-mono text-slate-400 block uppercase">SYNC MATRIX</span>
            <span className="text-[10px] font-mono font-bold text-slate-700 uppercase">HEALTHKIT CONNECT</span>
          </div>
        </div>
      </div>

    </div>
  );
}
