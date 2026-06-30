import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, Shield, Activity, Cpu, Award } from 'lucide-react';

interface OnboardingViewProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    id: 1,
    title: "ACTIVE BIOMETRICS",
    subtitle: "Real-time companion",
    description: "Track steps, heart rate, blood pressure, water volume, and sleep hygiene in one high-performance dashboard.",
    icon: Activity,
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 2,
    title: "INTELLIGENT AI COACH",
    subtitle: "AURA Adaptive Engine",
    description: "Query your personal biometric AI companion AURA to design customized routines, meals, and recovery schedules.",
    icon: Cpu,
    image: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 3,
    title: "GAMIFIED ATHLETE XP",
    subtitle: "Level Up Your Body",
    description: "Convert calories and active steps into Athlete XP. Level up your profile and earn rare achievement badges.",
    icon: Award,
    image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=800&q=80"
  }
];

export default function OnboardingView({ onComplete }: OnboardingViewProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide === SLIDES.length - 1) {
      onComplete();
    } else {
      setCurrentSlide(prev => prev + 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const Slide = SLIDES[currentSlide];
  const IconComponent = Slide.icon;

  return (
    <div className="relative w-full h-full bg-brand-bg select-none flex flex-col justify-between p-6 overflow-hidden">
      {/* Background Graphic and Gradients */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.img 
            key={Slide.id}
            src={Slide.image} 
            alt={Slide.title} 
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.35, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-brand-bg via-brand-bg/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-bg/70 via-transparent to-brand-bg/90" />
      </div>

      {/* Top Header */}
      <div className="relative z-10 w-full flex items-center justify-between pt-4">
        <div className="flex items-center gap-2">
          <div className="relative bg-brand-secondary p-2 rounded-xl border border-brand-primary/20">
            <Shield className="w-5 h-5 text-brand-primary" />
          </div>
          <span className="font-display font-black tracking-widest text-lg text-white">AURA</span>
        </div>
        
        <button 
          onClick={handleSkip}
          className="text-xs font-mono tracking-wider text-brand-primary uppercase hover:opacity-80 transition-opacity cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Slide Body */}
      <div className="relative z-10 w-full flex flex-col gap-6 mt-auto mb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={Slide.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-4"
          >
            {/* Slide Icon and Category */}
            <div className="flex items-center gap-2">
              <div className="bg-brand-primary/10 border border-brand-primary/30 p-2.5 rounded-xl">
                <IconComponent className="w-5 h-5 text-brand-primary" />
              </div>
              <span className="text-xs font-mono tracking-widest text-brand-primary uppercase font-bold">
                {Slide.subtitle}
              </span>
            </div>

            {/* Slide Headlines */}
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-none uppercase">
              {Slide.title}
            </h1>

            <p className="text-sm text-brand-muted font-light leading-relaxed max-w-[95%]">
              {Slide.description}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Progress dots & controls */}
        <div className="flex items-center justify-between border-t border-white/5 pt-6">
          {/* Progress Indicator Dots */}
          <div className="flex items-center gap-2">
            {SLIDES.map((_, idx) => (
              <div 
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-6 bg-brand-primary neon-glow' : 'w-2 bg-white/20'}`}
              />
            ))}
          </div>

          {/* Action Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleNext}
            className="bg-brand-primary text-brand-bg font-display font-extrabold text-xs tracking-wider uppercase px-6 py-3.5 rounded-xl flex items-center gap-2 shadow-lg shadow-brand-primary/20 cursor-pointer"
          >
            <span>{currentSlide === SLIDES.length - 1 ? 'Start Training' : 'Continue'}</span>
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
