import { Exercise, Badge, MealPlan, UserProfile, WorkoutLog, HeartRateLog, BloodPressureLog, WaterLog, SleepLog, StepsLog } from './types';

export const INITIAL_USER_PROFILE: UserProfile = {
  name: "Zain Khan",
  weight: 78,
  height: 182,
  bmi: 23.5,
  dailyGoalSteps: 10000,
  dailyGoalWater: 3000, // ml
  dailyGoalCalories: 2600, // kcal
  dailyGoalWorkoutMinutes: 45, // mins
  dailyGoalSleepHours: 8, // hours
  streak: 5,
  xp: 1450,
  level: 3,
  badges: [
    {
      id: "badge-1",
      title: "First Step",
      description: "Unlocked by starting your athletic journey.",
      icon: "Activity",
      unlockedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "badge-2",
      title: "Iron Core",
      description: "Completed 3 strength routines in a week.",
      icon: "Dumbbell",
      unlockedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
    }
  ]
};

export const ALL_BADGES: Badge[] = [
  {
    id: "badge-1",
    title: "First Step",
    description: "Unlocked by starting your athletic journey.",
    icon: "Activity",
    unlockedAt: ""
  },
  {
    id: "badge-2",
    title: "Iron Core",
    description: "Completed 3 strength routines in a week.",
    icon: "Dumbbell",
    unlockedAt: ""
  },
  {
    id: "badge-3",
    title: "Hydration Pro",
    description: "Met your water intake goal 5 days in a row.",
    icon: "Droplets",
    unlockedAt: ""
  },
  {
    id: "badge-4",
    title: "Sleep Titan",
    description: "Achieved over 8 hours of Good sleep 3 times.",
    icon: "Moon",
    unlockedAt: ""
  },
  {
    id: "badge-5",
    title: "AI Disciple",
    description: "Asked the AURA Coach for guidance 5 times.",
    icon: "Cpu",
    unlockedAt: ""
  },
  {
    id: "badge-6",
    title: "Century Runner",
    description: "Logged over 10,000 steps in a single day.",
    icon: "Flame",
    unlockedAt: ""
  }
];

export const INITIAL_EXERCISES: Exercise[] = [
  {
    id: "ex-1",
    name: "HIIT Sprint Interval",
    category: "Cardio",
    duration: 25,
    calories: 380,
    difficulty: "Intermediate",
    image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=800&q=80",
    description: "High-intensity max-effort sprints alternated with active recovery jogging. Triggers peak EPOC (afterburn) effect.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    steps: [
      "5-minute dynamic warm-up jog",
      "Sprint at 90-95% max heart rate for 30 seconds",
      "Recover with slow walking or jogging for 60 seconds",
      "Repeat the sprint/recovery cycle 10 times",
      "5-minute cool-down stretch"
    ]
  },
  {
    id: "ex-2",
    name: "Barbell Squat Protocol",
    category: "Strength",
    duration: 40,
    calories: 320,
    difficulty: "Advanced",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80",
    description: "The king of lower body movements. Built on compound muscle recruitment to trigger maximum anabolic release.",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    steps: [
      "Warm up with empty barbell for 12 reps",
      "Set 1: 10 reps at 65% 1RM (1 Rep Max)",
      "Set 2: 8 reps at 75% 1RM",
      "Set 3: 6 reps at 80% 1RM",
      "Set 4: 4 reps at 85% 1RM (Focus on eccentric control)"
    ]
  },
  {
    id: "ex-3",
    name: "Power Dumbbell Press",
    category: "Strength",
    duration: 30,
    calories: 220,
    difficulty: "Intermediate",
    image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80",
    description: "Unilateral stabilization training for the upper torso. Emphasizes mechanical tension and shoulder health.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    steps: [
      "Select dumbbells that allow strict form",
      "Retract scapula flat against the incline bench",
      "Lower dumbbells slowly over 3 seconds to chest level",
      "Explode upward through mid-chest fibers",
      "Perform 4 sets of 8-10 reps"
    ]
  },
  {
    id: "ex-4",
    name: "Hypertrophy Pull Routine",
    category: "Muscle",
    duration: 45,
    calories: 340,
    difficulty: "Advanced",
    image: "https://images.unsplash.com/photo-1605296867304-46d5465a25f1?auto=format&fit=crop&w=800&q=80",
    description: "Bespoke high-volume back and pull-chain developer targeting latissimus dorsi, rhomboids, and biceps.",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    steps: [
      "Weighted Pull-ups: 3 sets of 6-8 reps",
      "Barbell Bent Over Rows: 4 sets of 10 reps (overhand grip)",
      "Dumbbell Single-Arm Rows: 3 sets of 12 reps each side",
      "Incline Dumbbell Bicep Curls: 3 sets of 15 reps"
    ]
  },
  {
    id: "ex-5",
    name: "Vinyasa Flow Harmony",
    category: "Yoga",
    duration: 20,
    calories: 110,
    difficulty: "Beginner",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
    description: "Breath-locked movement flow to optimize mobility, core stability, and mindfulness after heavy strength training.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    steps: [
      "Child's pose transition to downward facing dog",
      "Inhale into plank, exhale lower to chaturanga",
      "Inhale upward facing dog, exhale back to downward dog",
      "Step forward to Warrior I & II on both sides",
      "Conclude with deep breathing meditation"
    ]
  },
  {
    id: "ex-6",
    name: "Sustained Tempo Run",
    category: "Running",
    duration: 35,
    calories: 460,
    difficulty: "Advanced",
    image: "https://images.unsplash.com/photo-1486218119243-13883505764c?auto=format&fit=crop&w=800&q=80",
    description: "Improves your lactic threshold. Runs performed at a challenging but sustainable aerobic pace.",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    steps: [
      "1-mile progressive warm-up jog",
      "Run 3 miles at target tempo pace (approx. 7.5-8.0 mph)",
      "Maintain active tall posture, breathing dynamically",
      "0.5-mile cool-down walk and leg sweeps"
    ]
  }
];

export const INITIAL_MEAL_PLANS: MealPlan[] = [
  {
    id: "meal-1",
    name: "Anabolic Egg & Avocado Toast",
    type: "Breakfast",
    calories: 480,
    protein: 32,
    carbs: 40,
    fat: 20,
    completed: false
  },
  {
    id: "meal-2",
    name: "Grilled Citrus Salmon & Quinoa",
    type: "Lunch",
    calories: 620,
    protein: 48,
    carbs: 55,
    fat: 22,
    completed: false
  },
  {
    id: "meal-3",
    name: "Isolate Whey shake & Berry Medley",
    type: "Snack",
    calories: 250,
    protein: 30,
    carbs: 15,
    fat: 3,
    completed: false
  },
  {
    id: "meal-4",
    name: "Teriyaki Beef Steak & Broccoli Rice",
    type: "Dinner",
    calories: 710,
    protein: 55,
    carbs: 65,
    fat: 18,
    completed: false
  }
];

// Sample Historical Logs (Past 7 Days for visual charts)
const today = new Date();
const getDateStr = (offsetDays: number): string => {
  const d = new Date(today);
  d.setDate(today.getDate() - offsetDays);
  return d.toISOString().split('T')[0];
};

export const INITIAL_STEPS_LOGS: StepsLog[] = [
  { id: "s-1", count: 8400, date: getDateStr(6) },
  { id: "s-2", count: 11200, date: getDateStr(5) },
  { id: "s-3", count: 9600, date: getDateStr(4) },
  { id: "s-4", count: 12100, date: getDateStr(3) },
  { id: "s-5", count: 10400, date: getDateStr(2) },
  { id: "s-6", count: 7200, date: getDateStr(1) },
  { id: "s-7", count: 4850, date: getDateStr(0) } // Today's dynamic starting steps
];

export const INITIAL_WATER_LOGS: WaterLog[] = [
  { id: "w-1", amount: 2500, timestamp: getDateStr(6) + "T14:22:00.000Z" },
  { id: "w-2", amount: 3200, timestamp: getDateStr(5) + "T19:30:00.000Z" },
  { id: "w-3", amount: 2800, timestamp: getDateStr(4) + "T16:11:00.000Z" },
  { id: "w-4", amount: 3500, timestamp: getDateStr(3) + "T21:45:00.000Z" },
  { id: "w-5", amount: 3000, timestamp: getDateStr(2) + "T18:05:00.000Z" },
  { id: "w-6", amount: 2200, timestamp: getDateStr(1) + "T20:15:00.000Z" },
  { id: "w-7", amount: 1250, timestamp: getDateStr(0) + "T09:30:00.000Z" } // Today's starting water
];

export const INITIAL_SLEEP_LOGS: SleepLog[] = [
  { id: "sl-1", hours: 7.5, quality: "Good", date: getDateStr(6) },
  { id: "sl-2", hours: 6.8, quality: "Fair", date: getDateStr(5) },
  { id: "sl-3", hours: 8.2, quality: "Good", date: getDateStr(4) },
  { id: "sl-4", hours: 7.9, quality: "Good", date: getDateStr(3) },
  { id: "sl-5", hours: 8.5, quality: "Good", date: getDateStr(2) },
  { id: "sl-6", hours: 6.2, quality: "Poor", date: getDateStr(1) },
  { id: "sl-7", hours: 7.8, quality: "Good", date: getDateStr(0) }
];

export const INITIAL_WORKOUT_LOGS: WorkoutLog[] = [
  { id: "wl-1", exerciseId: "ex-1", exerciseName: "HIIT Sprint Interval", date: getDateStr(5), duration: 25, calories: 380 },
  { id: "wl-2", exerciseId: "ex-2", exerciseName: "Barbell Squat Protocol", date: getDateStr(4), duration: 40, calories: 320 },
  { id: "wl-3", exerciseId: "ex-5", exerciseName: "Vinyasa Flow Harmony", date: getDateStr(3), duration: 20, calories: 110 },
  { id: "wl-4", exerciseId: "ex-3", exerciseName: "Power Dumbbell Press", date: getDateStr(2), duration: 30, calories: 220 },
  { id: "wl-5", exerciseId: "ex-6", exerciseName: "Sustained Tempo Run", date: getDateStr(1), duration: 35, calories: 460 }
];

export const INITIAL_HEART_RATE_LOGS: HeartRateLog[] = [
  { id: "hr-1", bpm: 72, timestamp: new Date(Date.now() - 30 * 1000).toISOString() },
  { id: "hr-2", bpm: 75, timestamp: new Date(Date.now() - 25 * 1000).toISOString() },
  { id: "hr-3", bpm: 70, timestamp: new Date(Date.now() - 20 * 1000).toISOString() },
  { id: "hr-4", bpm: 71, timestamp: new Date(Date.now() - 15 * 1000).toISOString() },
  { id: "hr-5", bpm: 73, timestamp: new Date(Date.now() - 10 * 1000).toISOString() },
  { id: "hr-6", bpm: 72, timestamp: new Date(Date.now() - 5 * 1000).toISOString() }
];

export const INITIAL_BLOOD_PRESSURE_LOGS: BloodPressureLog[] = [
  { id: "bp-1", systolic: 120, diastolic: 80, timestamp: getDateStr(5) + "T08:00:00.000Z" },
  { id: "bp-2", systolic: 118, diastolic: 79, timestamp: getDateStr(3) + "T08:15:00.000Z" },
  { id: "bp-3", systolic: 121, diastolic: 81, timestamp: getDateStr(1) + "T08:30:00.000Z" }
];
