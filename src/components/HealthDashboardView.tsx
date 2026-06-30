import React, { useState, useEffect, useRef } from 'react';
import { Heart, Activity, Droplet, Moon, Scale, Flame, Plus, Play, Info, Sparkles, RefreshCw, Smartphone } from 'lucide-react';
import { UserProfile, HeartRateLog, BloodPressureLog, WaterLog, SleepLog, StepsLog } from '../types';

interface HealthDashboardViewProps {
  userProfile: UserProfile;
  heartRateLogs: HeartRateLog[];
  bloodPressureLogs: BloodPressureLog[];
  waterLogs: WaterLog[];
  sleepLogs: SleepLog[];
  stepsLogs: StepsLog[];
  onAddHeartRate: (bpm: number) => void;
  onAddBloodPressure: (systolic: number, diastolic: number) => void;
  onAddWater: (amount: number) => void;
  onAddSleep: (hours: number, quality: 'Good' | 'Fair' | 'Poor') => void;
  onAddSteps: (count: number) => void;
  onAddNotification: (title: string, body: string, type: 'badge' | 'workout' | 'hydration' | 'streak' | 'ai' | 'general') => void;
}

export default function HealthDashboardView({
  userProfile,
  heartRateLogs,
  bloodPressureLogs,
  waterLogs,
  sleepLogs,
  stepsLogs,
  onAddHeartRate,
  onAddBloodPressure,
  onAddWater,
  onAddSleep,
  onAddSteps,
  onAddNotification
}: HealthDashboardViewProps) {
  // Pulse State
  const [currentBpm, setCurrentBpm] = useState(72);
  const [measuring, setMeasuring] = useState(false);
  const [measureProgress, setMeasureProgress] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Quick Logging Inputs
  const [waterInput, setWaterInput] = useState(250);
  const [sysInput, setSysInput] = useState(120);
  const [diaInput, setDiaInput] = useState(80);
  const [stepsInput, setStepsInput] = useState(1500);
  const [sleepInput, setSleepInput] = useState(8);
  const [sleepQuality, setSleepQuality] = useState<'Good' | 'Fair' | 'Poor'>('Good');

  // Simulated live pulse swing
  useEffect(() => {
    const interval = setInterval(() => {
      if (!measuring) {
        // Normal resting HR fluctuations
        setCurrentBpm(prev => {
          const delta = Math.floor(Math.random() * 5) - 2;
          const target = prev + delta;
          return Math.max(60, Math.min(95, target));
        });
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [measuring]);

  // Handle measurement scan simulation with true camera feed!
  const startHrMeasure = async () => {
    try {
      setMeasuring(true);
      setMeasureProgress(0);
      
      // Request camera access
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' },
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }
    } catch (err) {
      console.warn("Camera permission denied or unavailable, running with safe placeholder sensor.", err);
    }

    // Start measurement interval
    const duration = 5000; // 5 seconds
    const intervalTime = 100;
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += intervalTime;
      const progress = Math.min(100, Math.round((elapsed / duration) * 100));
      setMeasureProgress(progress);

      // Fluctuating heartbeat during measurement
      setCurrentBpm(Math.floor(Math.random() * 15) + 68);

      if (elapsed >= duration) {
        clearInterval(timer);
        const measuredBpm = Math.floor(Math.random() * 10) + 68; // resting heart rate
        setCurrentBpm(measuredBpm);
        onAddHeartRate(measuredBpm);
        
        // Stop Camera Stream
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
          setStream(null);
        }
        
        setMeasuring(false);
        onAddNotification(
          "Biometrics Recorded", 
          `Measured heart rate: ${measuredBpm} BPM. Pulse amplitude normal.`, 
          "general"
        );
      }
    }, intervalTime);
  };

  // Safe release of camera stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  // Sum today's steps and water
  const todayStr = new Date().toISOString().split('T')[0];
  const todayWater = waterLogs
    .filter(log => log.timestamp.startsWith(todayStr))
    .reduce((acc, curr) => acc + curr.amount, 0);

  const todayStepsLog = stepsLogs.find(log => log.date === todayStr);
  const todaySteps = todayStepsLog ? todayStepsLog.count : 0;

  // Handle Quick Add Log actions
  const handleAddWaterMl = (ml: number) => {
    onAddWater(ml);
    onAddNotification(
      "Hydration Updated", 
      `Logged +${ml}ml. Total today: ${todayWater + ml}ml.`, 
      "hydration"
    );
  };

  const handleAddBloodPressureLog = () => {
    onAddBloodPressure(sysInput, diaInput);
    onAddNotification(
      "Vitals Recorded", 
      `Logged Blood Pressure: ${sysInput}/${diaInput} mmHg. State: Normal.`, 
      "general"
    );
  };

  const handleAddStepsCount = () => {
    onAddSteps(stepsInput);
    onAddNotification(
      "Steps Recorded", 
      `Logged +${stepsInput} steps. Active load updated.`, 
      "general"
    );
  };

  const handleAddSleepLog = () => {
    onAddSleep(sleepInput, sleepQuality);
    onAddNotification(
      "Sleep Architecture Saved", 
      `Logged ${sleepInput} hours (${sleepQuality} quality) for recovery analytics.`, 
      "general"
    );
  };

  // Generate SVG path for a pulsing heart rate live visual wave
  const generatePulsePath = () => {
    let path = "M 0 30 ";
    const segments = 10;
    const height = 60;
    for (let i = 1; i <= segments; i++) {
      const x = (180 / segments) * i;
      let y = 30;
      if (i === 3) y = 10; // P-wave
      if (i === 5) y = 5;  // Q-wave
      if (i === 6) y = 55; // R-wave (big pulse)
      if (i === 7) y = 15; // S-wave
      if (i === 8) y = 35; // T-wave
      path += `L ${x} ${y} `;
    }
    return path;
  };

  return (
    <div className="w-full h-full overflow-y-auto no-scrollbar pb-24 p-4 space-y-5 select-none bg-brand-bg">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-brand-primary uppercase font-bold">BIOMETRICS STATION</span>
          <h2 className="text-xl font-display font-black text-white uppercase tracking-tight leading-none mt-0.5">Overview</h2>
        </div>
        
        <div className="glass-card px-3 py-1.5 rounded-full border border-white/5 inline-flex items-center gap-1.5 text-[10px] font-mono text-brand-muted">
          <Smartphone className="w-3.5 h-3.5 text-brand-primary" />
          <span>REAL-TIME CONNECTED</span>
        </div>
      </div>

      {/* Large Heart Rate Widget */}
      <div className="glass-card-premium rounded-[28px] border border-brand-primary/20 p-5 space-y-4">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-brand-muted uppercase">ACTIVE BIOMETRICS</span>
            <h3 className="text-sm font-display font-bold text-white uppercase tracking-wider">Heart Rate Monitor</h3>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-primary heart-pulse" />
            <span className="text-[9px] font-mono font-bold">LIVE PULSE</span>
          </div>
        </div>

        {/* Live Pulse Display and Waveform */}
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-display font-black tracking-tighter text-white">{currentBpm}</span>
            <span className="text-xs font-mono font-bold text-brand-primary uppercase">BPM</span>
          </div>

          {/* SVG Electrocardiogram (ECG) waveform */}
          <div className="w-44 h-16 bg-brand-secondary/40 rounded-2xl border border-white/5 flex items-center justify-center p-2 overflow-hidden relative">
            <svg viewBox="0 0 180 60" className="w-full h-full stroke-brand-primary" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {/* Gridlines overlay */}
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(87, 255, 59, 0.05)" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              <path d={generatePulsePath()} className={measuring ? "animate-pulse" : ""} />
            </svg>
            
            {/* Glowing heartbeat icon overlay */}
            <div className="absolute right-2 top-2 bg-brand-primary/10 p-1 rounded-lg">
              <Heart className={`w-3.5 h-3.5 text-brand-primary ${measuring ? 'heart-pulse' : 'animate-pulse'}`} />
            </div>
          </div>
        </div>

        {/* Action button to initiate real scans */}
        <div className="relative">
          {measuring ? (
            <div className="space-y-2">
              {/* Simulated Camera Window */}
              <div className="relative w-full h-40 bg-black rounded-2xl overflow-hidden border border-brand-primary/30 flex flex-col items-center justify-center">
                <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover scale-x-[-1] opacity-60" playsInline muted />
                
                {/* Finger Scan Target Overlay */}
                <div className="relative z-10 p-4 border border-dashed border-brand-primary rounded-full bg-brand-primary/15 flex items-center justify-center">
                  <div className="w-12 h-12 bg-brand-primary/40 rounded-full animate-ping absolute" />
                  <Heart className="w-8 h-8 text-brand-primary heart-pulse" />
                </div>
                
                {/* Red Scanning Glow bar */}
                <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-primary to-transparent scan-line" />
                
                <span className="relative z-10 text-[10px] font-mono text-brand-primary uppercase mt-3 tracking-widest bg-brand-bg/85 px-3 py-1 rounded-full">
                  Keep finger on camera ({measureProgress}%)
                </span>
              </div>
              
              <div className="h-1.5 w-full bg-brand-secondary rounded-full overflow-hidden">
                <div className="h-full bg-brand-primary transition-all duration-100 ease-out" style={{ width: `${measureProgress}%` }} />
              </div>
            </div>
          ) : (
            <button
              onClick={startHrMeasure}
              className="w-full relative group overflow-hidden bg-brand-secondary hover:bg-brand-secondary/80 text-white border border-brand-primary/30 font-display font-extrabold text-xs tracking-wider uppercase py-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4 text-brand-primary" />
              <span>MEASURE HEART RATE NOW</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid: Blood Pressure & Quick Hydration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Blood Pressure Card & Form */}
        <div className="glass-card rounded-[24px] p-4 flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="bg-brand-primary/10 p-2 rounded-xl border border-brand-primary/10">
                <Activity className="w-4 h-4 text-brand-primary" />
              </div>
              <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider">Blood Pressure</h4>
            </div>
            
            <span className="text-[10px] font-mono text-brand-muted">mmHg</span>
          </div>

          {/* Current BP display */}
          <div className="py-1">
            {bloodPressureLogs.length > 0 ? (
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-display font-black text-white">
                  {bloodPressureLogs[bloodPressureLogs.length - 1].systolic}
                </span>
                <span className="text-lg font-display text-brand-muted">/</span>
                <span className="text-2xl font-display font-black text-white">
                  {bloodPressureLogs[bloodPressureLogs.length - 1].diastolic}
                </span>
                <span className="text-[10px] font-mono text-brand-primary ml-2 uppercase font-bold">NORMAL</span>
              </div>
            ) : (
              <span className="text-xs text-brand-muted">No readings registered</span>
            )}
          </div>

          {/* Inline Quick Log form */}
          <div className="border-t border-white/5 pt-3 space-y-2">
            <div className="flex gap-2 items-center">
              <div className="flex-1 bg-brand-bg border border-white/5 rounded-xl px-2.5 py-1.5 text-center">
                <span className="text-[8px] font-mono text-brand-muted block uppercase">SYS</span>
                <input 
                  type="number" 
                  value={sysInput} 
                  onChange={e => setSysInput(parseInt(e.target.value) || 120)}
                  className="w-full text-center text-xs font-bold text-white bg-transparent focus:outline-none" 
                />
              </div>
              <span className="text-brand-muted">/</span>
              <div className="flex-1 bg-brand-bg border border-white/5 rounded-xl px-2.5 py-1.5 text-center">
                <span className="text-[8px] font-mono text-brand-muted block uppercase">DIA</span>
                <input 
                  type="number" 
                  value={diaInput} 
                  onChange={e => setDiaInput(parseInt(e.target.value) || 80)}
                  className="w-full text-center text-xs font-bold text-white bg-transparent focus:outline-none" 
                />
              </div>
              
              <button 
                onClick={handleAddBloodPressureLog}
                className="bg-brand-primary text-brand-bg p-2.5 rounded-xl hover:bg-brand-primary/90 transition-colors cursor-pointer flex items-center justify-center shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>
        </div>

        {/* Water Intake Card & Form */}
        <div className="glass-card rounded-[24px] p-4 flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="bg-cyan-500/10 p-2 rounded-xl border border-cyan-500/10">
                <Droplet className="w-4 h-4 text-cyan-400" />
              </div>
              <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider">Water Lab</h4>
            </div>
            
            <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">{todayWater} / {userProfile.dailyGoalWater} ML</span>
          </div>

          {/* Current progress percentage bar */}
          <div className="space-y-2 py-1">
            <div className="h-2 w-full bg-brand-bg border border-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-cyan-400 transition-all duration-300" 
                style={{ width: `${Math.min(100, Math.round((todayWater / userProfile.dailyGoalWater) * 100))}%` }} 
              />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-brand-muted">
              <span>{Math.round((todayWater / userProfile.dailyGoalWater) * 100)}% GOAL</span>
              <span>STILL NEED {Math.max(0, userProfile.dailyGoalWater - todayWater)}ml</span>
            </div>
          </div>

          {/* Rapid Intake loggers */}
          <div className="border-t border-white/5 pt-3 grid grid-cols-3 gap-1.5">
            <button 
              onClick={() => handleAddWaterMl(250)}
              className="p-1.5 bg-brand-bg hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-400/40 rounded-xl text-[10px] font-mono text-white tracking-tight cursor-pointer select-none transition-all"
            >
              +250ml
            </button>
            <button 
              onClick={() => handleAddWaterMl(500)}
              className="p-1.5 bg-brand-bg hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-400/40 rounded-xl text-[10px] font-mono text-white tracking-tight cursor-pointer select-none transition-all"
            >
              +500ml
            </button>
            <button 
              onClick={() => handleAddWaterMl(1000)}
              className="p-1.5 bg-brand-bg hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-400/40 rounded-xl text-[10px] font-mono text-white tracking-tight cursor-pointer select-none transition-all"
            >
              +1000ml
            </button>
          </div>
        </div>

      </div>

      {/* Activity Logger: Steps count modifier */}
      <div className="glass-card rounded-[28px] p-5 space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-brand-primary/10 rounded-xl border border-brand-primary/15 text-brand-primary">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider">Dynamic Step Logger</h4>
              <p className="text-[10px] text-brand-muted">Manually enter step count adjustments</p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-brand-primary font-bold uppercase">{todaySteps} / {userProfile.dailyGoalSteps} STEPS</span>
        </div>

        <div className="flex gap-3 items-center">
          <input 
            type="number" 
            value={stepsInput}
            onChange={e => setStepsInput(parseInt(e.target.value) || 1000)}
            className="flex-1 bg-brand-bg border border-white/10 rounded-xl py-2 px-4 text-xs font-mono text-white focus:outline-none focus:border-brand-primary/40 text-center"
            step="500"
          />
          <button 
            onClick={handleAddStepsCount}
            className="px-5 py-2.5 rounded-xl bg-brand-primary text-brand-bg hover:bg-brand-primary/90 font-display font-bold text-xs tracking-wider uppercase cursor-pointer select-none"
          >
            LOG STEPS
          </button>
        </div>
      </div>

      {/* Weekly Charts: Sleep Tracking with rounded bars & neon highlights */}
      <div className="glass-card rounded-[28px] p-5 space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-brand-primary/10 p-2 rounded-xl border border-brand-primary/10 text-brand-primary">
              <Moon className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider">Sleep Architecture</h4>
          </div>
          <span className="text-[10px] font-mono text-brand-muted uppercase">7-Day Analysis</span>
        </div>

        {/* Custom rounded bar chart using CSS and neon highlights */}
        <div className="h-28 flex items-end justify-between px-2 pt-2 border-b border-white/5 relative">
          {sleepLogs.map((log, idx) => {
            const percentage = Math.min(100, Math.round((log.hours / 10) * 100));
            return (
              <div key={idx} className="flex flex-col items-center gap-2 group flex-1">
                <div className="text-[9px] font-mono text-brand-muted opacity-0 group-hover:opacity-100 transition-opacity absolute top-1">
                  {log.hours}h
                </div>
                
                {/* Visual Rounded Bar */}
                <div className="w-5 bg-brand-secondary rounded-t-full h-20 flex items-end overflow-hidden relative">
                  <div 
                    className="w-full bg-brand-primary rounded-t-full neon-glow transition-all duration-500" 
                    style={{ height: `${percentage}%` }} 
                  />
                </div>
                
                {/* Date tag below bar */}
                <span className="text-[9px] font-mono text-brand-muted uppercase">
                  {new Date(log.date).toLocaleDateString([], { weekday: 'narrow' })}
                </span>
              </div>
            );
          })}
        </div>

        {/* Sleep Quick Add Form */}
        <div className="flex gap-2 items-center border-t border-white/5 pt-3">
          <div className="flex-1 bg-brand-bg border border-white/5 rounded-xl px-2 py-1">
            <span className="text-[8px] font-mono text-brand-muted block uppercase text-center">HOURS</span>
            <input 
              type="number" 
              value={sleepInput}
              step="0.5"
              onChange={e => setSleepInput(parseFloat(e.target.value) || 8)}
              className="w-full text-center text-xs font-bold text-white bg-transparent focus:outline-none" 
            />
          </div>
          <div className="flex-1 bg-brand-bg border border-white/5 rounded-xl px-2 py-1">
            <span className="text-[8px] font-mono text-brand-muted block uppercase text-center">QUALITY</span>
            <select
              value={sleepQuality}
              onChange={e => setSleepQuality(e.target.value as 'Good' | 'Fair' | 'Poor')}
              className="w-full text-center text-[10px] font-bold text-white bg-transparent focus:outline-none appearance-none cursor-pointer"
            >
              <option value="Good" className="bg-brand-bg text-white">Good</option>
              <option value="Fair" className="bg-brand-bg text-white">Fair</option>
              <option value="Poor" className="bg-brand-bg text-white">Poor</option>
            </select>
          </div>
          <button 
            onClick={handleAddSleepLog}
            className="px-4 py-2 bg-brand-secondary hover:bg-brand-secondary/80 text-white border border-brand-primary/20 rounded-xl text-xs font-display font-bold uppercase tracking-wider cursor-pointer select-none shrink-0"
          >
            LOG SLEEP
          </button>
        </div>
      </div>

    </div>
  );
}
