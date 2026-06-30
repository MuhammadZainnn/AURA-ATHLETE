import React, { useState } from 'react';
import { User, Trophy, Scale, Ruler, Sparkles, LogOut, Check, Heart, Smartphone, HelpCircle, Activity, ChevronRight, Droplet, Dumbbell, ShieldAlert, Cpu } from 'lucide-react';
import { UserProfile, Badge } from '../types';
import { ALL_BADGES } from '../data';

interface ProfileViewProps {
  userProfile: UserProfile;
  onUpdateProfile: (updatedProfile: Partial<UserProfile>) => void;
  onAddNotification: (title: string, body: string, type: 'badge' | 'workout' | 'hydration' | 'streak' | 'ai' | 'general') => void;
  onLogout: () => void;
}

export default function ProfileView({
  userProfile,
  onUpdateProfile,
  onAddNotification,
  onLogout
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(userProfile.name);
  const [weightInput, setWeightInput] = useState(userProfile.weight);
  const [heightInput, setHeightInput] = useState(userProfile.height);

  // Health Sync states
  const [healthKitSynced, setHealthKitSynced] = useState(true);
  const [googleFitSynced, setGoogleFitSynced] = useState(false);

  // Goal Inputs
  const [stepsGoal, setStepsGoal] = useState(userProfile.dailyGoalSteps);
  const [waterGoal, setWaterGoal] = useState(userProfile.dailyGoalWater);
  const [workoutGoal, setWorkoutGoal] = useState(userProfile.dailyGoalWorkoutMinutes);

  // Calculate dynamic BMI
  const heightInMeters = heightInput / 100;
  const computedBmi = parseFloat((weightInput / (heightInMeters * heightInMeters)).toFixed(1));

  const getBmiStatus = (bmiValue: number) => {
    if (bmiValue < 18.5) return { text: "UNDERWEIGHT", color: "text-amber-400" };
    if (bmiValue < 25) return { text: "OPTIMAL HEIGHT-TO-WEIGHT", color: "text-brand-primary" };
    if (bmiValue < 30) return { text: "OVERWEIGHT", color: "text-amber-500" };
    return { text: "HIGH DENSITY RESISTANCE", color: "text-red-500" };
  };

  const handleSaveChanges = () => {
    onUpdateProfile({
      name: nameInput,
      weight: weightInput,
      height: heightInput,
      bmi: computedBmi,
      dailyGoalSteps: stepsGoal,
      dailyGoalWater: waterGoal,
      dailyGoalWorkoutMinutes: workoutGoal
    });
    setEditing(false);
    onAddNotification(
      "Metrics Recalibrated", 
      "Your physical bio-profile and daily goal metrics have been successfully synchronized.", 
      "general"
    );
  };

  const toggleHealthKit = () => {
    const nextState = !healthKitSynced;
    setHealthKitSynced(nextState);
    if (nextState) {
      onAddNotification("Apple Health Authorized", "Historical data synchronized successfully.", "general");
    } else {
      onAddNotification("Apple Health Unlinked", "Data connection suspended.", "general");
    }
  };

  const toggleGoogleFit = () => {
    const nextState = !googleFitSynced;
    setGoogleFitSynced(nextState);
    if (nextState) {
      onAddNotification("Google Fit Authorized", "Activity ring integrations activated.", "general");
    } else {
      onAddNotification("Google Fit Unlinked", "Google sensor feed suspended.", "general");
    }
  };

  // Helper to check if a badge is unlocked by user
  const isUnlocked = (badgeId: string) => {
    return userProfile.badges.some(b => b.id === badgeId);
  };

  const getBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case 'Activity': return <Activity className="w-5 h-5 text-brand-primary" />;
      case 'Dumbbell': return <Dumbbell className="w-5 h-5 text-brand-primary" />;
      case 'Droplets': return <Droplet className="w-5 h-5 text-brand-primary" />;
      case 'Moon': return <HelpCircle className="w-5 h-5 text-brand-primary" />;
      case 'Cpu': return <Cpu className="w-5 h-5 text-brand-primary" />;
      default: return <Trophy className="w-5 h-5 text-brand-primary" />;
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto no-scrollbar pb-24 p-4 space-y-5 select-none bg-brand-bg">
      
      {/* Title */}
      <div>
        <span className="text-[10px] font-mono tracking-widest text-brand-primary uppercase font-bold">BIOMETRIC BIO-DATA</span>
        <h2 className="text-xl font-display font-black text-white uppercase tracking-tight leading-none mt-0.5">My Profile</h2>
      </div>

      {/* Avatar Card */}
      <div className="glass-card rounded-[28px] p-5 space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-brand-primary/20 blur-sm" />
            <div className="relative w-16 h-16 rounded-full bg-brand-secondary border-2 border-brand-primary flex items-center justify-center font-display font-black text-white text-xl">
              {userProfile.name.split(' ').map(n => n[0]).join('')}
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="font-display font-black text-white uppercase tracking-tight text-lg">{userProfile.name}</h3>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-brand-secondary inline-flex border border-white/5">
              <span className="text-[9px] font-mono font-bold text-brand-primary uppercase">LEVEL {userProfile.level} ATHLETE</span>
            </div>
            <p className="text-[10px] font-mono text-brand-muted uppercase">Experience: {userProfile.xp} XP</p>
          </div>
        </div>

        {/* Dynamic BMI readout */}
        <div className="bg-brand-secondary/40 border border-white/5 rounded-2xl p-3.5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[8px] font-mono text-brand-muted uppercase">BODY MASS INDEX</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-display font-black text-white">{computedBmi}</span>
              <span className="text-xs font-mono text-brand-muted uppercase">BMI</span>
            </div>
          </div>
          <div className="text-right">
            <span className={`text-[10px] font-display font-extrabold tracking-wide uppercase block ${getBmiStatus(computedBmi).color}`}>
              {getBmiStatus(computedBmi).text}
            </span>
            <span className="text-[9px] font-mono text-brand-muted uppercase">Calibration Optimal</span>
          </div>
        </div>

        {/* Height and Weight Sliders / Forms */}
        {editing ? (
          <div className="space-y-3 pt-2 border-t border-white/5">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono text-brand-muted">
                <span>ATHLETE NAME</span>
              </div>
              <input 
                type="text" 
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                className="w-full bg-brand-bg border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-primary/40 font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-brand-muted">
                  <span>WEIGHT ({weightInput} kg)</span>
                </div>
                <input 
                  type="range" 
                  min="45" 
                  max="150" 
                  value={weightInput}
                  onChange={e => setWeightInput(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-brand-bg rounded-lg appearance-none cursor-pointer accent-brand-primary"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-brand-muted">
                  <span>HEIGHT ({heightInput} cm)</span>
                </div>
                <input 
                  type="range" 
                  min="130" 
                  max="220" 
                  value={heightInput}
                  onChange={e => setHeightInput(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-brand-bg rounded-lg appearance-none cursor-pointer accent-brand-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="bg-brand-bg border border-white/5 rounded-xl px-2.5 py-1.5 text-center">
                <span className="text-[8px] font-mono text-brand-muted block uppercase">STEPS TARGET</span>
                <input 
                  type="number" 
                  value={stepsGoal} 
                  onChange={e => setStepsGoal(parseInt(e.target.value) || 10000)}
                  className="w-full text-center text-xs font-bold text-white bg-transparent focus:outline-none" 
                />
              </div>
              <div className="bg-brand-bg border border-white/5 rounded-xl px-2.5 py-1.5 text-center">
                <span className="text-[8px] font-mono text-brand-muted block uppercase">WATER (ML)</span>
                <input 
                  type="number" 
                  value={waterGoal} 
                  onChange={e => setWaterGoal(parseInt(e.target.value) || 3000)}
                  className="w-full text-center text-xs font-bold text-white bg-transparent focus:outline-none" 
                />
              </div>
              <div className="bg-brand-bg border border-white/5 rounded-xl px-2.5 py-1.5 text-center">
                <span className="text-[8px] font-mono text-brand-muted block uppercase">WORKOUT MINS</span>
                <input 
                  type="number" 
                  value={workoutGoal} 
                  onChange={e => setWorkoutGoal(parseInt(e.target.value) || 45)}
                  className="w-full text-center text-xs font-bold text-white bg-transparent focus:outline-none" 
                />
              </div>
            </div>

            <button
              onClick={handleSaveChanges}
              className="w-full py-2.5 rounded-xl bg-brand-primary text-brand-bg font-display font-extrabold text-xs tracking-wider uppercase transition-all neon-glow cursor-pointer"
            >
              SYNC CHANGES
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="w-full py-2.5 rounded-xl bg-brand-secondary hover:bg-brand-secondary/80 border border-white/5 hover:border-brand-primary/30 text-white font-display font-bold text-xs tracking-wider uppercase transition-all cursor-pointer"
          >
            EDIT PROFILE METRICS
          </button>
        )}
      </div>

      {/* Integration Sensors Toggles */}
      <div className="glass-card rounded-[28px] p-5 space-y-4">
        <div>
          <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider">Connected Ecosystems</h4>
          <p className="text-[10px] text-brand-muted">Authorize biometric feeds with Google/Apple repositories.</p>
        </div>

        <div className="space-y-2">
          {/* Apple Health */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-brand-secondary/40 border border-white/5">
            <div className="flex items-center gap-2.5">
              <div className="bg-red-500/10 p-2 rounded-xl text-red-500">
                <Heart className="w-4 h-4 fill-red-500" />
              </div>
              <div>
                <h5 className="text-xs font-display font-bold text-white uppercase">Apple Health Kit</h5>
                <span className="text-[9px] font-mono text-brand-muted">Steps, Active Calories, sleep</span>
              </div>
            </div>
            
            <button 
              onClick={toggleHealthKit}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-mono font-bold uppercase cursor-pointer select-none border transition-all ${
                healthKitSynced 
                  ? 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary' 
                  : 'bg-transparent border-white/10 text-brand-muted'
              }`}
            >
              {healthKitSynced ? "ACTIVE FEED" : "LINK FEED"}
            </button>
          </div>

          {/* Google Fit */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-brand-secondary/40 border border-white/5">
            <div className="flex items-center gap-2.5">
              <div className="bg-blue-500/10 p-2 rounded-xl text-blue-400">
                <Activity className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <h5 className="text-xs font-display font-bold text-white uppercase">Google Fit Repos</h5>
                <span className="text-[9px] font-mono text-brand-muted">Workout logs, GPS, speed</span>
              </div>
            </div>
            
            <button 
              onClick={toggleGoogleFit}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-mono font-bold uppercase cursor-pointer select-none border transition-all ${
                googleFitSynced 
                  ? 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary' 
                  : 'bg-transparent border-white/10 text-brand-muted'
              }`}
            >
              {googleFitSynced ? "ACTIVE FEED" : "LINK FEED"}
            </button>
          </div>
        </div>
      </div>

      {/* Achievement Badges Showcase */}
      <div className="glass-card rounded-[28px] p-5 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider">Achievement Badges</h4>
            <p className="text-[10px] text-brand-muted">Dynamic milestones unlocked during training cycles.</p>
          </div>
          <div className="bg-brand-primary/10 border border-brand-primary/20 px-2.5 py-1 rounded-lg text-brand-primary text-[10px] font-mono font-bold uppercase">
            {userProfile.badges.length} / {ALL_BADGES.length}
          </div>
        </div>

        {/* Badge Grid */}
        <div className="grid grid-cols-2 gap-3">
          {ALL_BADGES.map((badge) => {
            const unlocked = isUnlocked(badge.id);
            return (
              <div 
                key={badge.id}
                className={`p-3 rounded-2xl border flex items-start gap-2.5 relative transition-all ${
                  unlocked 
                    ? 'bg-brand-secondary/75 border-brand-primary/20 hover:border-brand-primary/40' 
                    : 'bg-brand-secondary/20 border-white/5 opacity-40 hover:opacity-50'
                }`}
              >
                {/* Icon wrapper */}
                <div className={`p-2 rounded-xl shrink-0 ${
                  unlocked ? 'bg-brand-primary/10 border border-brand-primary/20' : 'bg-brand-bg border border-white/10'
                }`}>
                  {getBadgeIcon(badge.icon)}
                </div>

                <div className="space-y-0.5">
                  <h5 className="text-[11px] font-display font-extrabold text-white uppercase tracking-tight leading-none">{badge.title}</h5>
                  <p className="text-[9px] text-brand-muted leading-tight font-light">{badge.description}</p>
                  {unlocked && (
                    <span className="block text-[8px] font-mono text-brand-primary font-bold uppercase mt-1">UNLOCKED</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Logout Trigger */}
      <button
        onClick={onLogout}
        className="w-full py-4 rounded-[20px] bg-brand-secondary/40 border border-white/5 text-brand-muted hover:text-red-400 hover:border-red-400/20 transition-all font-display font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer select-none"
      >
        <LogOut className="w-4 h-4 text-red-500" />
        <span>LOGOUT TO SPLASH MATRIX</span>
      </button>

    </div>
  );
}
