import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Send, X, Bot, User, Sparkles, MessageSquare, Dumbbell, Apple, Droplet, ArrowRight, Loader2 } from 'lucide-react';
import { ChatMessage, UserProfile } from '../types';

interface AiCoachViewProps {
  userProfile: UserProfile;
  onClose: () => void;
  onAddNotification: (title: string, body: string, type: 'badge' | 'workout' | 'hydration' | 'streak' | 'ai' | 'general') => void;
}

const QUICK_PROMPTS = [
  { text: "Create a 15-min HIIT workout", type: "workout", icon: Dumbbell },
  { text: "Suggest high-protein breakfast items", type: "nutrition", icon: Apple },
  { text: "What's the best heart rate zone for fat burn?", type: "cardio", icon: Bot },
  { text: "Draft a hydration schedule for sports", type: "water", icon: Droplet },
];

export default function AiCoachView({ userProfile, onClose, onAddNotification }: AiCoachViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: `Welcome to your AURA performance matrix, **${userProfile.name}**. I am your AURA AI Coach. \n\nI have analyzed your biological stats:\n- Height/Weight: **${userProfile.height}cm / ${userProfile.weight}kg**\n- BMI Ratio: **${userProfile.bmi}**\n- Current Daily Active Target: **${userProfile.dailyGoalWorkoutMinutes} minutes**\n\nHow would you like to optimize your performance today? Select a quick target below or type a bespoke query.`,
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Send chat request to our Express endpoint
      const response = await fetch('/api/coach', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-10), // Keep a small sliding window of chat context
          userProfile: userProfile
        })
      });

      if (!response.ok) {
        throw new Error('Server returned error');
      }

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.text || "I was unable to synchronize with my server. Please verify your connection or try again shortly.",
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiMsg]);
      
      // Award XP for consulting the Coach!
      onAddNotification("AURA Coach Synchronized", "You earned 15 XP for athletic consultation.", "ai");
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: "**AURA BIOMETRICS [OFFLINE MODE]**\n\nMy live core engine could not connect. Here is immediate athletic advice:\n\n1. Ensure your weight-to-work ratio remains stable by balancing structural lifting with progressive cardio.\n2. Hydrate systematically: drink **250ml** water every **60 minutes**.\n\n*Add your GEMINI_API_KEY to secrets to restore deep learning features.*",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="absolute inset-0 bg-brand-bg/95 z-40 flex flex-col p-4 select-none">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-brand-primary/10 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-brand-secondary border border-brand-primary/20">
            <Cpu className="w-5 h-5 text-brand-primary animate-pulse" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">AURA AI COACH</h3>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-ping" />
              <span className="text-[9px] font-mono text-brand-primary uppercase">Active Biometric Engine</span>
            </div>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-2 rounded-full hover:bg-white/5 text-brand-muted hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar pr-1 space-y-4 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
          >
            {/* Avatar */}
            <div className={`p-2 rounded-xl h-8 w-8 flex items-center justify-center shrink-0 border ${
              msg.sender === 'user' 
                ? 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary' 
                : 'bg-brand-secondary border-white/10 text-brand-muted'
            }`}>
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div className={`rounded-2xl p-3 text-xs leading-relaxed ${
              msg.sender === 'user'
                ? 'bg-brand-primary text-brand-bg font-medium rounded-tr-none'
                : 'bg-brand-secondary text-white border border-white/5 rounded-tl-none font-light'
            }`}>
              {/* Simple inline markdown formatting simulation for bold/list */}
              <div className="space-y-1.5 whitespace-pre-wrap">
                {msg.text.split('\n').map((line, idx) => {
                  let formatted = line;
                  // Handle list items
                  const isBullet = line.startsWith('- ') || line.startsWith('* ');
                  if (isBullet) formatted = line.substring(2);
                  
                  // Simple strong parser
                  const strongRegex = /\*\*(.*?)\*\*/g;
                  const parts = [];
                  let lastIndex = 0;
                  let match;
                  while ((match = strongRegex.exec(formatted)) !== null) {
                    if (match.index > lastIndex) {
                      parts.push(formatted.substring(lastIndex, match.index));
                    }
                    parts.push(<strong key={match.index} className="font-extrabold text-brand-primary">{match[1]}</strong>);
                    lastIndex = strongRegex.lastIndex;
                  }
                  if (lastIndex < formatted.length) {
                    parts.push(formatted.substring(lastIndex));
                  }

                  const content = parts.length > 0 ? parts : formatted;

                  return (
                    <p key={idx} className={isBullet ? 'pl-4 relative before:absolute before:left-1 before:top-1.5 before:w-1.5 before:h-1.5 before:rounded-full before:bg-brand-primary/60' : ''}>
                      {content}
                    </p>
                  );
                })}
              </div>
              <span className={`block text-[9px] text-right mt-1.5 font-mono ${msg.sender === 'user' ? 'text-brand-bg/60' : 'text-brand-muted/40'}`}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-2.5 mr-auto max-w-[85%]">
            <div className="p-2 rounded-xl h-8 w-8 bg-brand-secondary border border-white/10 text-brand-muted flex items-center justify-center">
              <Bot className="w-4 h-4 animate-spin text-brand-primary" />
            </div>
            <div className="bg-brand-secondary text-white border border-white/5 rounded-2xl rounded-tl-none p-3.5 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-brand-primary" />
              <span className="text-xs font-mono text-brand-primary tracking-wide">COMPUTING METRIC RESPONSE...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length === 1 && (
        <div className="mb-4">
          <p className="text-[10px] font-mono text-brand-muted/70 uppercase tracking-wider mb-2">QUICK DISPATCH SUGGESTIONS</p>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_PROMPTS.map((prompt, index) => {
              const Icon = prompt.icon;
              return (
                <button
                  key={index}
                  onClick={() => handleSendMessage(prompt.text)}
                  className="p-2.5 rounded-xl bg-brand-secondary border border-white/5 hover:border-brand-primary/30 text-left hover:bg-brand-secondary/80 transition-all group flex flex-col justify-between h-20 cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-brand-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] text-brand-muted group-hover:text-white leading-tight transition-colors line-clamp-2">
                    {prompt.text}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(input)}
          placeholder="Consult AURA engine (e.g. 'Build muscle meals')"
          className="w-full bg-brand-secondary border border-white/10 rounded-2xl py-3 px-4 text-xs text-white placeholder-brand-muted/50 focus:outline-none focus:border-brand-primary/40 pr-12 font-light"
        />
        <button
          onClick={() => handleSendMessage(input)}
          disabled={!input.trim() || loading}
          className="absolute right-2.5 top-2 bg-brand-primary text-brand-bg hover:bg-brand-primary/90 rounded-xl p-1.5 transition-colors disabled:opacity-45 disabled:hover:bg-brand-primary cursor-pointer"
        >
          <Send className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
