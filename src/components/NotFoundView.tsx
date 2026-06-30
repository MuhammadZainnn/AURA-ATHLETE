import React from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, ChevronRight, HelpCircle } from 'lucide-react';

interface NotFoundViewProps {
  onBackToSafety: () => void;
}

export default function NotFoundView({ onBackToSafety }: NotFoundViewProps) {
  return (
    <div className="relative w-full h-full bg-brand-bg flex flex-col justify-between p-6 select-none overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-[30%] left-[10%] w-[180px] h-[180px] rounded-full bg-red-500/5 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[200px] h-[200px] rounded-full bg-brand-primary/5 blur-[90px] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 w-full flex items-center gap-2 pt-4">
        <div className="relative bg-brand-secondary p-1.5 rounded-lg border border-red-500/25">
          <ShieldAlert className="w-4 h-4 text-red-500" />
        </div>
        <span className="font-display font-black text-xs text-white uppercase tracking-wider">AURA COMPILER</span>
      </div>

      {/* Main Body */}
      <div className="relative z-10 w-full text-center my-auto flex flex-col items-center gap-4">
        <div className="relative mb-2">
          <span className="font-display font-black text-8xl text-transparent bg-clip-text bg-gradient-to-b from-white to-neutral-800 leading-none">
            404
          </span>
          <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 bg-red-500 text-black text-[9px] font-mono tracking-widest uppercase font-black px-2 py-0.5 rounded-md">
            Vector Lost
          </div>
        </div>

        <h3 className="font-display font-black text-white uppercase text-lg tracking-tight leading-none mt-4">
          Biometric Route Out of Bounds
        </h3>
        <p className="text-xs text-brand-muted max-w-[85%] leading-relaxed font-light">
          The requested coordinate system is offline or does not exist inside our active athletic databases. Let's return you to the training dashboards.
        </p>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onBackToSafety}
          className="bg-brand-primary text-brand-bg hover:bg-brand-primary/90 font-display font-extrabold text-xs tracking-wider uppercase py-3.5 px-6 rounded-xl flex items-center gap-1.5 shadow-lg shadow-brand-primary/15 cursor-pointer mt-4"
        >
          <span>Return to Safety</span>
          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
        </motion.button>
      </div>

      {/* Footer */}
      <div className="w-full text-center text-[9px] font-mono text-brand-muted/40 uppercase tracking-widest pb-4">
        security checksum: 0xDEADBEEF
      </div>
    </div>
  );
}
