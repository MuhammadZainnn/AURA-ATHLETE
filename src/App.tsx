import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Home as HomeIcon, Dumbbell, Activity, User, Cpu, Shield, AlertCircle } from 'lucide-react';

import AppLayout from './components/AppLayout';
import SplashView from './components/SplashView';
import OnboardingView from './components/OnboardingView';
import LoginView from './components/LoginView';
import RegisterView from './components/RegisterView';
import ForgotPasswordView from './components/ForgotPasswordView';
import EmailVerificationView from './components/EmailVerificationView';
import DashboardView from './components/DashboardView';
import HealthDashboardView from './components/HealthDashboardView';
import WorkoutView from './components/WorkoutView';
import ProfileView from './components/ProfileView';
import AiCoachView from './components/AiCoachView';
import NotificationBanner from './components/NotificationBanner';
import NotFoundView from './components/NotFoundView';

import { AuthProvider, useAuth } from './context/AuthContext';
import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, getDocs, setDoc, addDoc, doc } from 'firebase/firestore';

import { 
  UserProfile, Exercise, WorkoutLog, 
  HeartRateLog, BloodPressureLog, WaterLog, SleepLog, StepsLog 
} from './types';

import { 
  INITIAL_USER_PROFILE, INITIAL_EXERCISES, INITIAL_WORKOUT_LOGS, 
  INITIAL_HEART_RATE_LOGS, INITIAL_BLOOD_PRESSURE_LOGS, INITIAL_WATER_LOGS, 
  INITIAL_SLEEP_LOGS, INITIAL_STEPS_LOGS, ALL_BADGES 
} from './data';

function AppContent() {
  const { 
    user, 
    loading, 
    userProfile, 
    guestMode, 
    onboardingCompleted, 
    completeOnboarding, 
    updateProfileData, 
    signOut 
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [exercises] = useState<Exercise[]>(INITIAL_EXERCISES);
  const [filterCategory, setFilterCategory] = useState<'All' | 'Cardio' | 'Strength' | 'Muscle' | 'Yoga' | 'Running'>('All');

  // Core biometric telemetry logs managed locally & synced with Firestore
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);
  const [heartRateLogs, setHeartRateLogs] = useState<HeartRateLog[]>([]);
  const [bloodPressureLogs, setBloodPressureLogs] = useState<BloodPressureLog[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>([]);
  const [stepsLogs, setStepsLogs] = useState<StepsLog[]>([]);

  // UI state overlays
  const [showAiCoach, setShowAiCoach] = useState<boolean>(false);
  const [activeNotification, setActiveNotification] = useState<{
    id: string;
    title: string;
    body: string;
    type?: 'badge' | 'workout' | 'hydration' | 'streak' | 'ai' | 'general';
  } | null>(null);

  const addNotification = (title: string, body: string, type: 'badge' | 'workout' | 'hydration' | 'streak' | 'ai' | 'general' = 'general') => {
    setActiveNotification({
      id: `notif-${Date.now()}`,
      title,
      body,
      type
    });
  };

  // Sync biometrics logs from Firestore when user logs in, or fallback to mock data
  useEffect(() => {
    const fetchUserTelemetry = async () => {
      if (!user) {
        if (guestMode) {
          // Recover guest logs from localStorage
          try {
            setWorkoutLogs(JSON.parse(localStorage.getItem('aura_guest_workout_logs') || '[]'));
            setHeartRateLogs(JSON.parse(localStorage.getItem('aura_guest_heart_logs') || '[]'));
            setBloodPressureLogs(JSON.parse(localStorage.getItem('aura_guest_bp_logs') || '[]'));
            setWaterLogs(JSON.parse(localStorage.getItem('aura_guest_water_logs') || '[]'));
            setSleepLogs(JSON.parse(localStorage.getItem('aura_guest_sleep_logs') || '[]'));
            setStepsLogs(JSON.parse(localStorage.getItem('aura_guest_steps_logs') || '[]'));
          } catch (e) {
            console.error("Failed to recover guest data:", e);
          }
        } else {
          setWorkoutLogs([]);
          setHeartRateLogs([]);
          setBloodPressureLogs([]);
          setWaterLogs([]);
          setSleepLogs([]);
          setStepsLogs([]);
        }
        return;
      }

      const uid = user.uid;
      try {
        // Fetch workout logs
        const workoutSnap = await getDocs(collection(db, 'users', uid, 'workoutLogs'));
        const wLogs = workoutSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as WorkoutLog));
        
        // Fetch heart rate logs
        const hrSnap = await getDocs(collection(db, 'users', uid, 'heartRateLogs'));
        const hrLogs = hrSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as HeartRateLog));

        // Fetch blood pressure logs
        const bpSnap = await getDocs(collection(db, 'users', uid, 'bloodPressureLogs'));
        const bpLogs = bpSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as BloodPressureLog));

        // Fetch water logs
        const waterSnap = await getDocs(collection(db, 'users', uid, 'waterLogs'));
        const watLogs = waterSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as WaterLog));

        // Fetch sleep logs
        const sleepSnap = await getDocs(collection(db, 'users', uid, 'sleepLogs'));
        const sLogs = sleepSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as SleepLog));

        // Fetch steps logs
        const stepsSnap = await getDocs(collection(db, 'users', uid, 'stepsLogs'));
        const stLogs = stepsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as StepsLog));

        // Check if fresh account. If everything is blank, auto-seed database with initial elegant mock history!
        if (wLogs.length === 0 && hrLogs.length === 0 && stLogs.length === 0) {
          console.log("Seeding fresh Firestore account with elite athlete mock dataset...");
          
          // Seed workout logs
          for (const item of INITIAL_WORKOUT_LOGS) {
            const { id, ...data } = item;
            await setDoc(doc(db, 'users', uid, 'workoutLogs', id), data);
          }
          // Seed heart rate logs
          for (const item of INITIAL_HEART_RATE_LOGS) {
            const { id, ...data } = item;
            await setDoc(doc(db, 'users', uid, 'heartRateLogs', id), data);
          }
          // Seed BP logs
          for (const item of INITIAL_BLOOD_PRESSURE_LOGS) {
            const { id, ...data } = item;
            await setDoc(doc(db, 'users', uid, 'bloodPressureLogs', id), data);
          }
          // Seed water logs
          for (const item of INITIAL_WATER_LOGS) {
            const { id, ...data } = item;
            await setDoc(doc(db, 'users', uid, 'waterLogs', id), data);
          }
          // Seed sleep logs
          for (const item of INITIAL_SLEEP_LOGS) {
            const { id, ...data } = item;
            await setDoc(doc(db, 'users', uid, 'sleepLogs', id), data);
          }
          // Seed steps logs
          for (const item of INITIAL_STEPS_LOGS) {
            const { id, ...data } = item;
            await setDoc(doc(db, 'users', uid, 'stepsLogs', id), data);
          }

          setWorkoutLogs(INITIAL_WORKOUT_LOGS);
          setHeartRateLogs(INITIAL_HEART_RATE_LOGS);
          setBloodPressureLogs(INITIAL_BLOOD_PRESSURE_LOGS);
          setWaterLogs(INITIAL_WATER_LOGS);
          setSleepLogs(INITIAL_SLEEP_LOGS);
          setStepsLogs(INITIAL_STEPS_LOGS);
        } else {
          setWorkoutLogs(wLogs);
          setHeartRateLogs(hrLogs);
          setBloodPressureLogs(bpLogs);
          setWaterLogs(watLogs);
          setSleepLogs(sLogs);
          setStepsLogs(stLogs);
        }
      } catch (err) {
        console.error("Firestore telemetry fetch error, defaulting to local cache", err);
        // Recover from standard offline localStorage
        setWorkoutLogs(INITIAL_WORKOUT_LOGS);
        setHeartRateLogs(INITIAL_HEART_RATE_LOGS);
        setBloodPressureLogs(INITIAL_BLOOD_PRESSURE_LOGS);
        setWaterLogs(INITIAL_WATER_LOGS);
        setSleepLogs(INITIAL_SLEEP_LOGS);
        setStepsLogs(INITIAL_STEPS_LOGS);
      }
    };

    fetchUserTelemetry();
  }, [user, guestMode]);

  // Writer helpers syncing state to Firestore
  const handleUpdateProfile = async (updated: Partial<UserProfile>) => {
    try {
      await updateProfileData(updated);
    } catch (e) {
      console.error("Failed to sync profile change", e);
    }
  };

  const handleIncrementXP = async (xpAmount: number) => {
    if (!userProfile) return;
    let nextXp = userProfile.xp + xpAmount;
    let nextLevel = userProfile.level;
    const xpNeeded = userProfile.level * 1000;
    
    if (nextXp >= xpNeeded) {
      nextLevel += 1;
      nextXp -= xpNeeded;
      setTimeout(() => {
        addNotification(
          "Level Up Unlocked!", 
          `Superb! You reached Athlete Level ${nextLevel}. Dynamic bio limits expanded.`, 
          "badge"
        );
      }, 1000);
    }

    await handleUpdateProfile({ xp: nextXp, level: nextLevel });
  };

  const handleLogWorkout = async (exerciseId: string, duration: number, calories: number) => {
    const exercise = exercises.find(ex => ex.id === exerciseId);
    if (!exercise || !userProfile) return;

    const logDate = new Date().toISOString().split('T')[0];
    const newLog: Omit<WorkoutLog, 'id'> = {
      exerciseId,
      exerciseName: exercise.name,
      date: logDate,
      duration,
      calories
    };

    if (user && !guestMode) {
      try {
        const docRef = await addDoc(collection(db, 'users', user.uid, 'workoutLogs'), newLog);
        setWorkoutLogs(prev => [...prev, { id: docRef.id, ...newLog }]);
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/workoutLogs`);
      }
    } else {
      const offlineLog = { id: `wl-${Date.now()}`, ...newLog };
      setWorkoutLogs(prev => {
        const next = [...prev, offlineLog];
        localStorage.setItem('aura_guest_workout_logs', JSON.stringify(next));
        return next;
      });
    }

    // Update streak if first workout today
    const hadWorkoutToday = workoutLogs.some(log => log.date === logDate);
    if (!hadWorkoutToday) {
      const nextStreak = userProfile.streak + 1;
      await handleUpdateProfile({ streak: nextStreak });
      setTimeout(() => {
        addNotification(
          "Performance Streak Extended", 
          `That is ${nextStreak} consecutive days of dynamic bio-activation. Keep moving!`, 
          "streak"
        );
      }, 1500);
    }

    // Badge Check: Iron Core (3 workouts completed)
    if (workoutLogs.length + 1 >= 3 && !userProfile.badges.some(b => b.id === 'badge-2')) {
      unlockBadge('badge-2');
    }
  };

  const unlockBadge = async (badgeId: string) => {
    if (!userProfile) return;
    const targetBadge = ALL_BADGES.find(b => b.id === badgeId);
    if (!targetBadge || userProfile.badges.some(b => b.id === badgeId)) return;

    const unlockedBadge = {
      ...targetBadge,
      unlockedAt: new Date().toISOString()
    };

    const updatedBadges = [...userProfile.badges, unlockedBadge];
    await handleUpdateProfile({ badges: updatedBadges });

    setTimeout(() => {
      addNotification(
        "Badge Achievement Unlocked", 
        `Earned badge: [${unlockedBadge.title}]. description: ${unlockedBadge.description}`, 
        "badge"
      );
    }, 2000);
  };

  const handleAddHeartRate = async (bpm: number) => {
    const newLog: Omit<HeartRateLog, 'id'> = {
      bpm,
      timestamp: new Date().toISOString()
    };

    if (user && !guestMode) {
      try {
        const docRef = await addDoc(collection(db, 'users', user.uid, 'heartRateLogs'), newLog);
        setHeartRateLogs(prev => [...prev, { id: docRef.id, ...newLog }].slice(-20));
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/heartRateLogs`);
      }
    } else {
      const offlineLog = { id: `hr-${Date.now()}`, ...newLog };
      setHeartRateLogs(prev => {
        const next = [...prev, offlineLog].slice(-20);
        localStorage.setItem('aura_guest_heart_logs', JSON.stringify(next));
        return next;
      });
    }
  };

  const handleAddBloodPressure = async (systolic: number, diastolic: number) => {
    const newLog: Omit<BloodPressureLog, 'id'> = {
      systolic,
      diastolic,
      timestamp: new Date().toISOString()
    };

    if (user && !guestMode) {
      try {
        const docRef = await addDoc(collection(db, 'users', user.uid, 'bloodPressureLogs'), newLog);
        setBloodPressureLogs(prev => [...prev, { id: docRef.id, ...newLog }].slice(-10));
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/bloodPressureLogs`);
      }
    } else {
      const offlineLog = { id: `bp-${Date.now()}`, ...newLog };
      setBloodPressureLogs(prev => {
        const next = [...prev, offlineLog].slice(-10);
        localStorage.setItem('aura_guest_bp_logs', JSON.stringify(next));
        return next;
      });
    }
  };

  const handleAddWater = async (amount: number) => {
    if (!userProfile) return;
    const newLog: Omit<WaterLog, 'id'> = {
      amount,
      timestamp: new Date().toISOString()
    };

    let updatedLogsList: WaterLog[] = [];
    if (user && !guestMode) {
      try {
        const docRef = await addDoc(collection(db, 'users', user.uid, 'waterLogs'), newLog);
        const savedLog = { id: docRef.id, ...newLog };
        setWaterLogs(prev => {
          updatedLogsList = [...prev, savedLog];
          return updatedLogsList;
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/waterLogs`);
      }
    } else {
      const offlineLog = { id: `w-${Date.now()}`, ...newLog };
      setWaterLogs(prev => {
        updatedLogsList = [...prev, offlineLog];
        localStorage.setItem('aura_guest_water_logs', JSON.stringify(updatedLogsList));
        return updatedLogsList;
      });
    }

    // Badge Check: Hydration Pro
    const todayStr = new Date().toISOString().split('T')[0];
    const todayWaterTotal = updatedLogsList
      .filter(l => l.timestamp.startsWith(todayStr))
      .reduce((acc, curr) => acc + curr.amount, 0);

    if (todayWaterTotal >= userProfile.dailyGoalWater && !userProfile.badges.some(b => b.id === 'badge-3')) {
      unlockBadge('badge-3');
    }
  };

  const handleAddSleep = async (hours: number, quality: 'Good' | 'Fair' | 'Poor') => {
    if (!userProfile) return;
    const todayStr = new Date().toISOString().split('T')[0];
    const newLog: Omit<SleepLog, 'id'> = {
      hours,
      quality,
      date: todayStr
    };

    if (user && !guestMode) {
      try {
        const docRef = await addDoc(collection(db, 'users', user.uid, 'sleepLogs'), newLog);
        setSleepLogs(prev => [...prev.filter(l => l.date !== todayStr), { id: docRef.id, ...newLog }].slice(-7));
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/sleepLogs`);
      }
    } else {
      const offlineLog = { id: `sl-${Date.now()}`, ...newLog };
      setSleepLogs(prev => {
        const next = [...prev.filter(l => l.date !== todayStr), offlineLog].slice(-7);
        localStorage.setItem('aura_guest_sleep_logs', JSON.stringify(next));
        return next;
      });
    }

    if (hours >= 8 && quality === 'Good' && !userProfile.badges.some(b => b.id === 'badge-4')) {
      unlockBadge('badge-4');
    }
  };

  const handleAddSteps = async (count: number) => {
    if (!userProfile) return;
    const todayStr = new Date().toISOString().split('T')[0];
    const existingLog = stepsLogs.find(l => l.date === todayStr);
    const updatedCount = (existingLog ? existingLog.count : 0) + count;

    const newLog: Omit<StepsLog, 'id'> = {
      count: updatedCount,
      date: todayStr
    };

    if (user && !guestMode) {
      try {
        // Steps ID is set to date to prevent multiple records for same day
        await setDoc(doc(db, 'users', user.uid, 'stepsLogs', todayStr), newLog, { merge: true });
        setStepsLogs(prev => [...prev.filter(l => l.date !== todayStr), { id: todayStr, ...newLog }]);
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/stepsLogs/${todayStr}`);
      }
    } else {
      const offlineLog = { id: todayStr, ...newLog };
      setStepsLogs(prev => {
        const next = [...prev.filter(l => l.date !== todayStr), offlineLog];
        localStorage.setItem('aura_guest_steps_logs', JSON.stringify(next));
        return next;
      });
    }

    if (updatedCount >= 10000 && !userProfile.badges.some(b => b.id === 'badge-6')) {
      unlockBadge('badge-6');
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/splash');
    addNotification("Session Signed Out", "Biometric synchronization suspended.", "general");
  };

  // Guard routing elements
  const isTabActive = (tab: string) => {
    return location.pathname === `/${tab}`;
  };

  // Center Coach panel control
  const handleOpenAiCoach = () => {
    if (!user && !guestMode) {
      addNotification("AURA Coach Restricted", "Please authenticate your biometric gateway first.", "general");
      navigate('/login');
    } else {
      setShowAiCoach(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-brand-bg flex flex-col items-center justify-center p-6 text-center select-none font-sans">
        <div className="relative mb-4">
          <div className="absolute -inset-1 rounded-full bg-brand-primary/30 blur-sm animate-pulse" />
          <div className="relative bg-brand-secondary p-4 rounded-2xl border border-brand-primary/20">
            <Shield className="w-8 h-8 text-brand-primary animate-spin" />
          </div>
        </div>
        <span className="text-[10px] font-mono tracking-widest text-brand-primary uppercase font-bold animate-pulse">Initializing AURA Biosystem...</span>
      </div>
    );
  }

  const isLoggedIn = !!userProfile && (!!user || guestMode) && (guestMode || !!user?.emailVerified);
  const getCurrentTab = () => {
    const p = location.pathname.replace('/', '');
    return p || 'home';
  };

  return (
    <AppLayout
      userProfile={userProfile}
      isLoggedIn={isLoggedIn}
      currentTab={getCurrentTab()}
      onNavigate={(tab) => {
        if (tab === 'home') { setFilterCategory('All'); navigate('/home'); }
        else navigate(`/${tab}`);
      }}
      onOpenAiCoach={handleOpenAiCoach}
      onLogout={handleLogout}
    >
      <div className="w-full h-full flex flex-col justify-between relative bg-brand-bg text-white">
        
        {/* iOS Notification Banner Alert */}
        <NotificationBanner 
          notification={activeNotification} 
          onDismiss={() => setActiveNotification(null)} 
        />

        {/* AI Coach Floating chat panel */}
        <AnimatePresence>
          {showAiCoach && userProfile && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="absolute inset-0 z-40"
            >
              <AiCoachView 
                userProfile={userProfile} 
                onClose={() => setShowAiCoach(false)} 
                onAddNotification={addNotification}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active View Router Outlet */}
        <div className="flex-1 w-full overflow-hidden relative">
          <Routes>
            {/* Main Auth Flow routes */}
            <Route path="/splash" element={
              <SplashView onStart={() => {
                if (!onboardingCompleted) {
                  navigate('/onboarding');
                } else if (!user && !guestMode) {
                  navigate('/login');
                } else {
                  navigate('/home');
                }
              }} />
            } />

            <Route path="/onboarding" element={
              <OnboardingView onComplete={() => {
                completeOnboarding();
                navigate('/login');
              }} />
            } />

            <Route path="/login" element={
              <LoginView 
                onNavigateToRegister={() => navigate('/register')}
                onNavigateToForgotPassword={() => navigate('/forgot-password')}
                onLoginSuccess={() => {
                  if (user && !user.emailVerified && !guestMode) {
                    navigate('/verify-email');
                  } else {
                    navigate('/home');
                  }
                }}
              />
            } />

            <Route path="/register" element={
              <RegisterView 
                onNavigateToLogin={() => navigate('/login')}
                onRegisterSuccess={() => {
                  if (user && !user.emailVerified && !guestMode) {
                    navigate('/verify-email');
                  } else {
                    navigate('/home');
                  }
                }}
              />
            } />

            <Route path="/forgot-password" element={
              <ForgotPasswordView onNavigateToLogin={() => navigate('/login')} />
            } />

            <Route path="/verify-email" element={
              <EmailVerificationView 
                onVerificationSuccess={() => navigate('/home')} 
                onLogout={handleLogout}
              />
            } />

            {/* Core Authenticated Tab Screens */}
            <Route path="/home" element={
              (!user && !guestMode) ? <Navigate to="/login" replace /> :
              (user && !user.emailVerified && !guestMode) ? <Navigate to="/verify-email" replace /> :
              userProfile ? (
                <DashboardView 
                  userProfile={userProfile}
                  workoutLogs={workoutLogs}
                  onNavigate={(tab) => {
                    if (tab === 'workout') navigate('/workout');
                    if (tab === 'stats') navigate('/stats');
                    if (tab === 'profile') navigate('/profile');
                  }}
                  onFilterCategory={(cat) => {
                    setFilterCategory(cat);
                    navigate('/workout');
                  }}
                  onAddNotification={addNotification}
                  onOpenAiCoach={handleOpenAiCoach}
                />
              ) : null
            } />

            <Route path="/workout" element={
              (!user && !guestMode) ? <Navigate to="/login" replace /> :
              (user && !user.emailVerified && !guestMode) ? <Navigate to="/verify-email" replace /> :
              userProfile ? (
                <WorkoutView 
                  userProfile={userProfile}
                  exercises={exercises}
                  onLogWorkout={handleLogWorkout}
                  onAddNotification={addNotification}
                  onIncrementXP={handleIncrementXP}
                  initialFilterCategory={filterCategory}
                />
              ) : null
            } />

            <Route path="/stats" element={
              (!user && !guestMode) ? <Navigate to="/login" replace /> :
              (user && !user.emailVerified && !guestMode) ? <Navigate to="/verify-email" replace /> :
              userProfile ? (
                <HealthDashboardView 
                  userProfile={userProfile}
                  heartRateLogs={heartRateLogs}
                  bloodPressureLogs={bloodPressureLogs}
                  waterLogs={waterLogs}
                  sleepLogs={sleepLogs}
                  stepsLogs={stepsLogs}
                  onAddHeartRate={handleAddHeartRate}
                  onAddBloodPressure={handleAddBloodPressure}
                  onAddWater={handleAddWater}
                  onAddSleep={handleAddSleep}
                  onAddSteps={handleAddSteps}
                  onAddNotification={addNotification}
                />
              ) : null
            } />

            <Route path="/profile" element={
              (!user && !guestMode) ? <Navigate to="/login" replace /> :
              (user && !user.emailVerified && !guestMode) ? <Navigate to="/verify-email" replace /> :
              userProfile ? (
                <ProfileView 
                  userProfile={userProfile}
                  onUpdateProfile={handleUpdateProfile}
                  onAddNotification={addNotification}
                  onLogout={handleLogout}
                />
              ) : null
            } />

            {/* Direct fallback root coordinate */}
            <Route path="/" element={<Navigate to="/splash" replace />} />

            {/* Robust 404 Out of Bounds Page */}
            <Route path="/404" element={<NotFoundView onBackToSafety={() => navigate('/home')} />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </div>

        {/* Bottom Simulated iOS Style Navigation Bar (Only visible when logged in & verified on mobile) */}
        {userProfile && (user || guestMode) && (guestMode || user?.emailVerified) && (
          <div className="md:hidden relative z-30 w-full bg-brand-bg/95 backdrop-blur-md border-t border-white/5 py-2.5 px-6 flex justify-between items-center select-none shadow-xl shadow-black/40">
            
            {/* Home Tab */}
            <button 
              onClick={() => { setFilterCategory('All'); navigate('/home'); }}
              className="flex flex-col items-center gap-1 cursor-pointer group flex-1"
            >
              <div className="relative">
                <HomeIcon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isTabActive('home') ? 'text-brand-primary fill-brand-primary/10' : 'text-brand-muted'}`} />
                {isTabActive('home') && (
                  <motion.div layoutId="nav-dot" className="absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-brand-primary rounded-full neon-glow" />
                )}
              </div>
              <span className={`text-[9px] font-display font-black tracking-wide uppercase transition-colors ${isTabActive('home') ? 'text-brand-primary' : 'text-brand-muted/70 group-hover:text-white'}`}>
                Home
              </span>
            </button>

            {/* Workout Tab */}
            <button 
              onClick={() => navigate('/workout')}
              className="flex flex-col items-center gap-1 cursor-pointer group flex-1"
            >
              <div className="relative">
                <Dumbbell className={`w-5 h-5 transition-transform group-hover:scale-110 ${isTabActive('workout') ? 'text-brand-primary fill-brand-primary/10' : 'text-brand-muted'}`} />
                {isTabActive('workout') && (
                  <motion.div layoutId="nav-dot" className="absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-brand-primary rounded-full neon-glow" />
                )}
              </div>
              <span className={`text-[9px] font-display font-black tracking-wide uppercase transition-colors ${isTabActive('workout') ? 'text-brand-primary' : 'text-brand-muted/70 group-hover:text-white'}`}>
                Workout
              </span>
            </button>

            {/* Floating Center Coach AI Button */}
            <button 
              onClick={handleOpenAiCoach}
              className="flex flex-col items-center gap-1 cursor-pointer group flex-1 relative -top-4"
            >
              <div className="w-12 h-12 rounded-full bg-brand-primary text-brand-bg flex items-center justify-center shadow-lg shadow-brand-primary/20 hover:scale-115 active:scale-90 transition-all border border-brand-primary">
                <Cpu className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="text-[8px] font-mono tracking-widest text-brand-primary uppercase absolute -bottom-3">
                AURA AI
              </span>
            </button>

            {/* Stats Tab */}
            <button 
              onClick={() => navigate('/stats')}
              className="flex flex-col items-center gap-1 cursor-pointer group flex-1"
            >
              <div className="relative">
                <Activity className={`w-5 h-5 transition-transform group-hover:scale-110 ${isTabActive('stats') ? 'text-brand-primary' : 'text-brand-muted'}`} />
                {isTabActive('stats') && (
                  <motion.div layoutId="nav-dot" className="absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-brand-primary rounded-full neon-glow" />
                )}
              </div>
              <span className={`text-[9px] font-display font-black tracking-wide uppercase transition-colors ${isTabActive('stats') ? 'text-brand-primary' : 'text-brand-muted/70 group-hover:text-white'}`}>
                Stats
              </span>
            </button>

            {/* Profile Tab */}
            <button 
              onClick={() => navigate('/profile')}
              className="flex flex-col items-center gap-1 cursor-pointer group flex-1"
            >
              <div className="relative">
                <User className={`w-5 h-5 transition-transform group-hover:scale-110 ${isTabActive('profile') ? 'text-brand-primary fill-brand-primary/10' : 'text-brand-muted'}`} />
                {isTabActive('profile') && (
                  <motion.div layoutId="nav-dot" className="absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-brand-primary rounded-full neon-glow" />
                )}
              </div>
              <span className={`text-[9px] font-display font-black tracking-wide uppercase transition-colors ${isTabActive('profile') ? 'text-brand-primary' : 'text-brand-muted/70 group-hover:text-white'}`}>
                Profile
              </span>
            </button>

          </div>
        )}

      </div>
    </AppLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <AppContent />
      </HashRouter>
    </AuthProvider>
  );
}
