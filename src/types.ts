export type ActiveTab = 'home' | 'workout' | 'stats' | 'profile';

export interface UserProfile {
  name: string;
  weight: number; // in kg
  height: number; // in cm
  bmi: number;
  dailyGoalSteps: number;
  dailyGoalWater: number; // in ml
  dailyGoalCalories: number; // in kcal
  dailyGoalWorkoutMinutes: number; // in mins
  dailyGoalSleepHours: number; // in hours
  streak: number;
  xp: number;
  level: number;
  badges: Badge[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  category: 'Cardio' | 'Strength' | 'Muscle' | 'Yoga' | 'Running';
  duration: number; // minutes
  calories: number; // burned kcal
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  image: string;
  description: string;
  videoUrl: string;
  steps: string[];
}

export interface WorkoutLog {
  id: string;
  exerciseId: string;
  exerciseName: string;
  date: string; // ISO String (date only, e.g., '2026-06-30')
  duration: number; // mins
  calories: number; // kcal
}

export interface HeartRateLog {
  id: string;
  bpm: number;
  timestamp: string; // ISO datetime
}

export interface BloodPressureLog {
  id: string;
  systolic: number;
  diastolic: number;
  timestamp: string; // ISO datetime
}

export interface WaterLog {
  id: string;
  amount: number; // ml
  timestamp: string; // ISO datetime
}

export interface SleepLog {
  id: string;
  hours: number;
  quality: 'Good' | 'Fair' | 'Poor';
  date: string; // YYYY-MM-DD
}

export interface StepsLog {
  id: string;
  count: number;
  date: string; // YYYY-MM-DD
}

export interface MealPlan {
  id: string;
  name: string;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
  completed: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string; // ISO datetime
}
