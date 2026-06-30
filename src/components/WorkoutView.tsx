import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Clock, Play, Dumbbell, Sparkles, X, ChevronRight, CheckCircle, Search, HelpCircle, Trophy } from 'lucide-react';
import { Exercise, UserProfile } from '../types';

interface WorkoutViewProps {
  userProfile: UserProfile;
  exercises: Exercise[];
  onLogWorkout: (exerciseId: string, duration: number, calories: number) => void;
  onAddNotification: (title: string, body: string, type: 'badge' | 'workout' | 'hydration' | 'streak' | 'ai' | 'general') => void;
  onIncrementXP: (xpAmount: number) => void;
  initialFilterCategory?: 'All' | 'Cardio' | 'Strength' | 'Muscle' | 'Yoga' | 'Running';
}

export default function WorkoutView({
  userProfile,
  exercises,
  onLogWorkout,
  onAddNotification,
  onIncrementXP,
  initialFilterCategory = 'All'
}: WorkoutViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Cardio' | 'Strength' | 'Muscle' | 'Yoga' | 'Running'>(initialFilterCategory);
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Active workout timer session state
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [initialSeconds, setInitialSeconds] = useState(0);
  const [completedOverlay, setCompletedOverlay] = useState(false);

  // Video guide overlay state
  const [videoGuideExercise, setVideoGuideExercise] = useState<Exercise | null>(null);

  // Sync category filter if changed from dashboard
  useEffect(() => {
    setSelectedCategory(initialFilterCategory);
  }, [initialFilterCategory]);

  // Handle active workout timer ticks
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && timerRunning && activeExercise) {
      // Workout completed naturally!
      handleCompleteWorkout();
    }
    return () => clearInterval(interval);
  }, [timerRunning, secondsLeft]);

  const handleStartWorkout = (exercise: Exercise) => {
    setActiveExercise(exercise);
    const durationSeconds = exercise.duration * 60; // Simulate full length or speed up for testing
    // To make it fun and testable, we'll configure a speed-up factor if they want, but let's give a robust timer 
    // where they can tap "Complete" anytime, or wait for the countdown. Let's make the default simulation 45 seconds so it feels realistic but completes quickly!
    const simulatedSeconds = Math.min(45, durationSeconds);
    setSecondsLeft(simulatedSeconds);
    setInitialSeconds(simulatedSeconds);
    setTimerRunning(true);
    onAddNotification(
      "Session Started", 
      `Active timer initiated for: ${exercise.name}. Focus on your posture.`, 
      "workout"
    );
  };

  const handleCompleteWorkout = () => {
    if (!activeExercise) return;
    setTimerRunning(false);
    
    // Log in database
    onLogWorkout(activeExercise.id, activeExercise.duration, activeExercise.calories);
    
    // Increment XP & trigger notifications
    onIncrementXP(150);
    onAddNotification(
      "Workout Completed!", 
      `Burned ${activeExercise.calories} kcal during ${activeExercise.name}. Earned +150 XP!`, 
      "workout"
    );

    setActiveExercise(null);
    setCompletedOverlay(true);
  };

  const handleCancelWorkout = () => {
    setTimerRunning(false);
    setActiveExercise(null);
    onAddNotification("Session Aborted", "Workout cancelled. No stats recorded.", "general");
  };

  // Filter exercises
  const filteredExercises = exercises.filter(ex => {
    const matchesCategory = selectedCategory === 'All' || ex.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'All' || ex.difficulty === selectedDifficulty;
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          ex.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesDifficulty && matchesSearch;
  });

  return (
    <div className="w-full h-full overflow-y-auto no-scrollbar pb-24 p-4 space-y-5 select-none bg-brand-bg">
      
      {/* Search and Title */}
      <div className="space-y-3">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-brand-primary uppercase font-bold">PERFORMANCE REGIMENS</span>
          <h2 className="text-xl font-display font-black text-white uppercase tracking-tight leading-none mt-0.5">Workout Studio</h2>
        </div>

        {/* Dynamic Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-brand-muted absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search exercises (e.g. HIIT, Squats)"
            className="w-full bg-brand-secondary border border-white/5 rounded-2xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-brand-muted/50 focus:outline-none focus:border-brand-primary/40"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-3 text-brand-muted hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Category Selectors */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {(['All', 'Cardio', 'Strength', 'Muscle', 'Yoga', 'Running'] as const).map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-2xl text-xs font-display font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
              selectedCategory === cat 
                ? 'bg-brand-primary border-brand-primary text-brand-bg neon-glow' 
                : 'bg-brand-secondary border-white/5 text-brand-muted hover:border-brand-primary/30 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Difficulty Tabs */}
      <div className="bg-brand-secondary/40 p-1 rounded-2xl border border-white/5 flex gap-1">
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map(diff => (
          <button
            key={diff}
            onClick={() => setSelectedDifficulty(diff)}
            className={`flex-1 text-center py-1.5 rounded-xl text-[10px] font-display font-bold uppercase tracking-wider transition-all cursor-pointer ${
              selectedDifficulty === diff 
                ? 'bg-brand-primary/10 border border-brand-primary/20 text-brand-primary' 
                : 'text-brand-muted hover:text-white'
            }`}
          >
            {diff}
          </button>
        ))}
      </div>

      {/* List of Exercises */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <span className="text-[10px] font-mono tracking-widest text-brand-muted uppercase font-bold">RECOMMENDED TRAINING</span>
          <span className="text-[9px] font-mono text-brand-primary font-bold">{filteredExercises.length} DISCOVERED</span>
        </div>

        {filteredExercises.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredExercises.map(ex => (
              <div 
                key={ex.id}
                className="glass-card rounded-[24px] overflow-hidden border border-white/5 flex flex-col justify-between group hover:border-brand-primary/20 transition-all"
              >
                {/* Backdrop Image */}
                <div className="relative h-44 w-full bg-brand-secondary overflow-hidden">
                  <img 
                    src={ex.image} 
                    alt={ex.name} 
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-bg via-transparent to-black/35" />
                  
                  {/* Category Chip */}
                  <div className="absolute top-3 left-3 bg-brand-primary text-brand-bg px-2.5 py-1 rounded-lg text-[9px] font-display font-black tracking-wider uppercase shadow-md shadow-black/40">
                    {ex.category}
                  </div>

                  {/* Difficulty level */}
                  <div className="absolute top-3 right-3 bg-brand-bg/80 text-white px-2 py-0.5 rounded-lg text-[9px] font-mono tracking-tight border border-white/10 uppercase">
                    {ex.difficulty}
                  </div>

                  {/* Guide play button overlay */}
                  <button 
                    onClick={() => setVideoGuideExercise(ex)}
                    className="absolute inset-0 m-auto w-11 h-11 bg-black/75 hover:bg-black hover:scale-110 active:scale-95 text-brand-primary rounded-full border border-brand-primary/20 flex items-center justify-center transition-all cursor-pointer shadow-lg"
                  >
                    <Play className="w-4 h-4 fill-brand-primary ml-0.5" />
                  </button>
                </div>

                {/* Info and button */}
                <div className="p-4 space-y-3">
                  <div>
                    <h4 className="font-display font-extrabold text-white text-base uppercase leading-tight tracking-tight">{ex.name}</h4>
                    <p className="text-[11px] text-brand-muted mt-1 leading-normal font-light line-clamp-2">{ex.description}</p>
                  </div>

                  {/* Specs */}
                  <div className="flex items-center gap-4 text-[10px] font-mono text-brand-muted">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-brand-primary" />
                      {ex.duration} MIN
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-brand-primary" />
                      {ex.calories} KCAL
                    </span>
                  </div>

                  {/* Start Workout Button */}
                  <button
                    onClick={() => handleStartWorkout(ex)}
                    className="w-full py-2.5 rounded-xl bg-brand-secondary border border-brand-primary/20 hover:bg-brand-primary/10 hover:border-brand-primary/40 text-white hover:text-brand-primary font-display font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer select-none"
                  >
                    <Play className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>START WORKOUT</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-[24px] p-8 text-center border border-white/5 space-y-2">
            <HelpCircle className="w-10 h-10 text-brand-muted mx-auto opacity-50" />
            <h4 className="text-sm font-display font-bold text-white uppercase">No Exercises Found</h4>
            <p className="text-xs text-brand-muted font-light max-w-[80%] mx-auto">Try resetting your difficulty filters or adjusting your category search.</p>
          </div>
        )}
      </div>

      {/* Fullscreen Timer Overlay */}
      <AnimatePresence>
        {activeExercise && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-brand-bg/98 z-50 flex flex-col justify-between p-6 select-none"
          >
            {/* Header */}
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <div>
                <span className="text-[10px] font-mono text-brand-primary uppercase font-bold tracking-widest block">ACTIVE TRAINING PROTOCOL</span>
                <h3 className="font-display font-black text-white uppercase text-base tracking-tight leading-tight mt-0.5">{activeExercise.name}</h3>
              </div>
              <button 
                onClick={handleCancelWorkout}
                className="p-2 bg-brand-secondary/80 rounded-full border border-white/10 text-brand-muted hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Concentric Progress Ring Countdown */}
            <div className="flex flex-col items-center justify-center flex-grow py-6">
              <div className="relative w-56 h-56 flex items-center justify-center">
                {/* SVG Progress Circle */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="112"
                    cy="112"
                    r="98"
                    className="stroke-brand-secondary"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <motion.circle
                    cx="112"
                    cy="112"
                    r="98"
                    className="stroke-brand-primary"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 98}
                    animate={{
                      strokeDashoffset: (2 * Math.PI * 98) * (1 - secondsLeft / initialSeconds)
                    }}
                    transition={{ ease: "linear", duration: 0.5 }}
                  />
                </svg>

                {/* Time Inside */}
                <div className="absolute flex flex-col items-center justify-center text-center space-y-1">
                  <span className="text-5xl font-display font-black text-white tracking-tighter">
                    {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-mono text-brand-muted uppercase tracking-widest">ESTIMATED TIMER</span>
                </div>
              </div>

              {/* Progress Bar info */}
              <div className="text-center mt-6 space-y-1">
                <p className="text-xs text-brand-muted">Target Calories: <span className="text-brand-primary font-bold">{Math.round((1 - secondsLeft / initialSeconds) * activeExercise.calories)} / {activeExercise.calories} KCAL</span></p>
                <p className="text-[10px] text-brand-muted/60 font-mono uppercase tracking-wider">Dynamic effort calibration active</p>
              </div>
            </div>

            {/* Instruction block */}
            <div className="bg-brand-secondary rounded-[24px] border border-white/5 p-4 mb-4">
              <span className="text-[8px] font-mono text-brand-primary uppercase font-bold block mb-1">UP NEXT INSTRUCTIONS</span>
              <p className="text-xs text-white font-light leading-relaxed">
                {activeExercise.steps[Math.min(activeExercise.steps.length - 1, Math.floor((1 - secondsLeft / initialSeconds) * activeExercise.steps.length))]}
              </p>
            </div>

            {/* Controls */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className={`py-3.5 rounded-2xl font-display font-extrabold text-xs tracking-wider uppercase cursor-pointer select-none border transition-all ${
                  timerRunning 
                    ? 'bg-transparent border-white/10 text-white hover:bg-white/5' 
                    : 'bg-brand-primary text-brand-bg border-brand-primary hover:bg-brand-primary/90 neon-glow'
                }`}
              >
                {timerRunning ? "PAUSE TRAINING" : "RESUME TRAINING"}
              </button>

              <button
                onClick={handleCompleteWorkout}
                className="py-3.5 rounded-2xl bg-brand-primary text-brand-bg font-display font-extrabold text-xs tracking-wider uppercase cursor-pointer select-none hover:bg-brand-primary/90 transition-all neon-glow flex items-center justify-center gap-1"
              >
                <CheckCircle className="w-4 h-4 stroke-[2.5]" />
                <span>COMPLETE NOW</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video Guide Modal */}
      <AnimatePresence>
        {videoGuideExercise && (
          <div className="absolute inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
            <div className="glass-card-premium rounded-[28px] border border-brand-primary/20 max-w-sm w-full overflow-hidden flex flex-col">
              <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div>
                  <span className="text-[8px] font-mono text-brand-primary uppercase font-bold">ATHLETIC TUTORIAL GUIDE</span>
                  <h4 className="text-xs font-display font-extrabold text-white uppercase tracking-wider">{videoGuideExercise.name}</h4>
                </div>
                <button 
                  onClick={() => setVideoGuideExercise(null)}
                  className="p-1.5 rounded-full hover:bg-white/5 text-brand-muted hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Simulated media player video stream */}
              <div className="relative aspect-video bg-brand-secondary flex flex-col justify-between p-4">
                <video 
                  src={videoGuideExercise.videoUrl} 
                  autoPlay 
                  loop 
                  muted 
                  controls
                  className="absolute inset-0 w-full h-full object-cover" 
                />
              </div>

              {/* Exercise steps guide */}
              <div className="p-4 space-y-3 bg-brand-bg">
                <h5 className="text-[10px] font-mono text-brand-primary font-bold uppercase">TRAINING MATRIX STEPS</h5>
                <ol className="text-xs text-brand-muted space-y-1.5 list-decimal pl-4 font-light leading-relaxed">
                  {videoGuideExercise.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Celebration Overlay Popup */}
      <AnimatePresence>
        {completedOverlay && (
          <div className="absolute inset-0 bg-brand-bg/95 z-50 flex flex-col items-center justify-center p-6 text-center select-none">
            <div className="relative mb-4">
              <div className="absolute -inset-2 bg-brand-primary rounded-full blur-md opacity-35 animate-ping" />
              <div className="relative bg-brand-secondary border border-brand-primary/30 p-5 rounded-full text-brand-primary">
                <Trophy className="w-12 h-12 heart-pulse" />
              </div>
            </div>
            
            <span className="text-[10px] font-mono text-brand-primary uppercase font-bold tracking-widest block">SESSION COMPLETED</span>
            <h3 className="text-3xl font-display font-black text-white uppercase tracking-tight leading-none mt-1">SUPERB PERFORMANCE!</h3>
            <p className="text-xs text-brand-muted mt-2 max-w-[80%] font-light leading-relaxed">
              Your biometric workload logs have been dynamically synced with our performance analytics.
            </p>

            {/* XP Gained display */}
            <div className="my-6 glass-card px-6 py-3 rounded-2xl border border-brand-primary/20 inline-flex items-center gap-3">
              <div className="text-left border-r border-white/10 pr-3">
                <span className="text-[8px] font-mono text-brand-muted block uppercase">EXPERIENCE LOAD</span>
                <span className="text-sm font-display font-bold text-white uppercase">+150 XP</span>
              </div>
              <div className="text-left">
                <span className="text-[8px] font-mono text-brand-muted block uppercase">RECOVERY VALUE</span>
                <span className="text-sm font-display font-bold text-brand-primary uppercase">OPTIMAL</span>
              </div>
            </div>

            <button
              onClick={() => setCompletedOverlay(false)}
              className="w-full max-w-xs py-3.5 rounded-2xl bg-brand-primary text-brand-bg font-display font-extrabold text-xs tracking-wider uppercase cursor-pointer select-none hover:bg-brand-primary/90 transition-all neon-glow"
            >
              LOG COMPLETED WORKOUT
            </button>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
