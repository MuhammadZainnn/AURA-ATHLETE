import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, ChevronRight, ChevronLeft, Mail, Lock, User, Activity, AlertCircle, Sparkles, Scale, Ruler, Flame, Droplets, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from '../types';

interface RegisterViewProps {
  onNavigateToLogin: () => void;
  onRegisterSuccess: () => void;
}

export default function RegisterView({ 
  onNavigateToLogin, 
  onRegisterSuccess 
}: RegisterViewProps) {
  const { signUp, updateProfileData, setGuestUser } = useAuth();
  
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Biometric questionnaire state
  const [name, setName] = useState('');
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(175);
  const [dailyGoalSteps, setDailyGoalSteps] = useState(10000);
  const [dailyGoalWater, setDailyGoalWater] = useState(2500);
  const [dailyGoalCalories, setDailyGoalCalories] = useState(2500);
  const [dailyGoalWorkoutMinutes, setDailyGoalWorkoutMinutes] = useState(45);
  const [dailyGoalSleepHours, setDailyGoalSleepHours] = useState(8);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (step === 1) {
      if (!email || !password || !confirmPassword) {
        setError("Please complete all registry fields.");
        return;
      }
      if (password.length < 6) {
        setError("Passcode must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passcodes do not match.");
        return;
      }
      setStep(2);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      setError("Please input your athlete signature name.");
      return;
    }

    setError(null);
    setLoading(true);

    // Compute BMI: weight (kg) / height (m)^2
    const heightInMeters = height / 100;
    const bmiValue = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));

    const finalProfile: UserProfile = {
      name,
      weight,
      height,
      bmi: bmiValue,
      dailyGoalSteps,
      dailyGoalWater,
      dailyGoalCalories,
      dailyGoalWorkoutMinutes,
      dailyGoalSleepHours,
      streak: 1,
      xp: 100,
      level: 1,
      badges: []
    };

    try {
      await signUp(email, password);
      
      // Update the user profile document in Firestore
      await updateProfileData(finalProfile);
      
      onRegisterSuccess();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError("This email identity is already linked to an AURA credential.");
        setStep(1);
      } else if (err.code === 'auth/invalid-email') {
        setError("Malformed email layout. Please inspect input.");
        setStep(1);
      } else {
        // Fall back to local guest mode registration if Firebase fails
        console.warn("Firebase registry unavailable, writing offline guest...");
        setGuestUser(finalProfile);
        onRegisterSuccess();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full h-full bg-brand-bg flex flex-col p-6 overflow-y-auto no-scrollbar">
      {/* Step Stepper Header */}
      <div className="w-full flex items-center justify-between pt-4 pb-6 border-b border-white/5 z-10">
        <div className="flex items-center gap-2">
          <div className="relative bg-brand-secondary p-1.5 rounded-lg border border-brand-primary/15">
            <Shield className="w-4 h-4 text-brand-primary" />
          </div>
          <span className="font-display font-black text-sm text-white uppercase tracking-wider">AURA REGISTRY</span>
        </div>
        <div className="flex items-center gap-1 font-mono text-[10px] text-brand-muted uppercase">
          <span className={step === 1 ? 'text-brand-primary font-bold' : ''}>SECURITY</span>
          <span>/</span>
          <span className={step === 2 ? 'text-brand-primary font-bold' : ''}>BIOMETRICS</span>
        </div>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2.5 bg-red-950/40 border border-red-500/20 p-3.5 rounded-xl text-red-400 text-xs mt-4 z-10"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.form 
            key="step1"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            onSubmit={handleNextStep}
            className="w-full flex flex-col gap-5 mt-6 z-10 flex-1"
          >
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-xl font-bold text-white uppercase">
                Step 1: Security Setup
              </h2>
              <p className="text-xs text-brand-muted font-light">
                Initialize your AURA profile with a certified email gateway.
              </p>
            </div>

            {/* Email */}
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@aurastudios.com"
                  className="w-full bg-brand-secondary border border-white/5 focus:border-brand-primary/30 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-brand-muted/30 outline-none transition-all font-mono"
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono tracking-widest text-brand-muted uppercase font-bold">
                Passcode (Min 6 Characters)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-muted/50">
                  <Lock className="w-4.5 h-4.5" />
                </div>
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-brand-secondary border border-white/5 focus:border-brand-primary/30 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-brand-muted/30 outline-none transition-all font-mono"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono tracking-widest text-brand-muted uppercase font-bold">
                Confirm Passcode
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-muted/50">
                  <Lock className="w-4.5 h-4.5" />
                </div>
                <input 
                  type="password" 
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-brand-secondary border border-white/5 focus:border-brand-primary/30 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-brand-muted/30 outline-none transition-all font-mono"
                />
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="w-full bg-brand-primary text-brand-bg font-display font-extrabold text-sm tracking-wider uppercase py-4 rounded-xl flex items-center justify-center gap-2 mt-auto shadow-lg shadow-brand-primary/10 cursor-pointer"
            >
              <span>Verify credentials</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </motion.button>
          </motion.form>
        ) : (
          <motion.form 
            key="step2"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            onSubmit={handleRegister}
            className="w-full flex flex-col gap-5 mt-6 z-10 flex-1"
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={() => setStep(1)}
                  className="p-1 text-brand-muted hover:text-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h2 className="font-display text-xl font-bold text-white uppercase">
                  Step 2: Bio Questionnaire
                </h2>
              </div>
              <p className="text-xs text-brand-muted font-light ml-7">
                Customize your biometric telemetry limits.
              </p>
            </div>

            {/* Full Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono tracking-widest text-brand-muted uppercase font-bold">
                Athlete Display Signature
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-muted/50">
                  <User className="w-4.5 h-4.5" />
                </div>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Zain Khan"
                  className="w-full bg-brand-secondary border border-white/5 focus:border-brand-primary/30 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-brand-muted/30 outline-none transition-all"
                />
              </div>
            </div>

            {/* Height & Weight row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono tracking-widest text-brand-muted uppercase font-bold flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-brand-primary" />
                  Weight (KG)
                </label>
                <input 
                  type="number" 
                  required
                  min={20}
                  max={400}
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-full bg-brand-secondary border border-white/5 focus:border-brand-primary/30 rounded-xl py-3 text-center text-sm text-white outline-none font-mono"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono tracking-widest text-brand-muted uppercase font-bold flex items-center gap-1">
                  <Ruler className="w-3.5 h-3.5 text-brand-primary" />
                  Height (CM)
                </label>
                <input 
                  type="number" 
                  required
                  min={100}
                  max={250}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full bg-brand-secondary border border-white/5 focus:border-brand-primary/30 rounded-xl py-3 text-center text-sm text-white outline-none font-mono"
                />
              </div>
            </div>

            {/* Goals Row */}
            <div className="flex flex-col gap-3.5 bg-brand-secondary/40 border border-white/5 p-4 rounded-xl">
              <div className="flex items-center gap-1.5 text-brand-primary">
                <Sparkles className="w-4 h-4" />
                <span className="text-[10px] font-mono tracking-widest uppercase font-bold">Daily Target Goals</span>
              </div>

              {/* Steps & Water */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-mono text-brand-muted uppercase">Daily Steps</span>
                  <input 
                    type="number" 
                    value={dailyGoalSteps}
                    onChange={(e) => setDailyGoalSteps(Number(e.target.value))}
                    className="bg-brand-secondary border border-white/5 py-1.5 text-center text-xs text-white rounded-lg outline-none font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-mono text-brand-muted uppercase flex items-center justify-center gap-0.5">
                    <Droplets className="w-3 h-3 text-blue-400" /> Water (ML)
                  </span>
                  <input 
                    type="number" 
                    value={dailyGoalWater}
                    onChange={(e) => setDailyGoalWater(Number(e.target.value))}
                    className="bg-brand-secondary border border-white/5 py-1.5 text-center text-xs text-white rounded-lg outline-none font-mono"
                  />
                </div>
              </div>

              {/* Calories & Workout Mins */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-mono text-brand-muted uppercase flex items-center justify-center gap-0.5">
                    <Flame className="w-3 h-3 text-orange-500" /> Active Calories
                  </span>
                  <input 
                    type="number" 
                    value={dailyGoalCalories}
                    onChange={(e) => setDailyGoalCalories(Number(e.target.value))}
                    className="bg-brand-secondary border border-white/5 py-1.5 text-center text-xs text-white rounded-lg outline-none font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-mono text-brand-muted uppercase flex items-center justify-center gap-0.5">
                    <Activity className="w-3 h-3 text-brand-primary" /> Workout (Mins)
                  </span>
                  <input 
                    type="number" 
                    value={dailyGoalWorkoutMinutes}
                    onChange={(e) => setDailyGoalWorkoutMinutes(Number(e.target.value))}
                    className="bg-brand-secondary border border-white/5 py-1.5 text-center text-xs text-white rounded-lg outline-none font-mono"
                  />
                </div>
              </div>

              {/* Sleep Hours */}
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-mono text-brand-muted uppercase flex items-center gap-0.5 justify-center">
                  <Moon className="w-3 h-3 text-indigo-400" /> Sleep Target (Hours)
                </span>
                <input 
                  type="number" 
                  step="0.5"
                  value={dailyGoalSleepHours}
                  onChange={(e) => setDailyGoalSleepHours(Number(e.target.value))}
                  className="bg-brand-secondary border border-white/5 py-1.5 text-center text-xs text-white rounded-lg outline-none font-mono w-1/2 mx-auto"
                />
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full bg-brand-primary text-brand-bg font-display font-extrabold text-sm tracking-wider uppercase py-4 rounded-xl flex items-center justify-center gap-2 mt-auto shadow-lg shadow-brand-primary/10 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-brand-bg border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account Profile</span>
                  <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="w-full flex justify-center pb-4 pt-6 z-10">
        <p className="text-xs text-brand-muted">
          Already have credentials?{' '}
          <button 
            onClick={onNavigateToLogin}
            className="text-brand-primary font-bold hover:underline cursor-pointer"
          >
            Sign In Gate
          </button>
        </p>
      </div>
    </div>
  );
}
