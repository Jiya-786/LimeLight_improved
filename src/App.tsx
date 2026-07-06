/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import LiveStudioWorkspace from './components/LiveStudioWorkspace';
import { 
  Mic, 
  Clock, 
  Compass, 
  Sparkles, 
  Layers, 
  Upload, 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  Volume2, 
  Sliders, 
  HelpCircle, 
  Check, 
  ArrowRight,
  TrendingUp,
  AlertCircle,
  FileText,
  Timer,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  X,
  Maximize2,
  Minimize2,
  Calendar,
  Settings,
  Flame,
  Wifi,
  ExternalLink,
  Plus
} from 'lucide-react';

// Custom RevealCard Component using Framer Motion
function RevealCard({ 
  children, 
  direction = 'up', 
  delay = 0 
}: { 
  children: React.ReactNode; 
  direction?: 'left' | 'right' | 'up'; 
  delay?: number; 
}) {
  const getVariants = () => {
    const x = direction === 'left' ? -48 : direction === 'right' ? 48 : 0;
    const y = direction === 'up' ? 48 : 0;
    return {
      hidden: { opacity: 0, x, y },
      visible: { opacity: 1, x: 0, y: 0 }
    };
  };

  return (
    <motion.div
      variants={getVariants()}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1, margin: "0px 0px -50px 0px" }}
      transition={{ 
        duration: 0.8, 
        ease: [0.16, 1, 0.3, 1], // Custom smooth easeOut cubic
        delay: delay / 1000 
      }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}

// Scroll Prompter Word-by-Word Highlight Component
function ScrollPrompter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Calculate progress of this container passing through the viewport
      const start = rect.top - viewportHeight + 150;
      const end = rect.bottom - 150;
      const total = end - start;
      const scrollPercent = (viewportHeight - rect.top) / (rect.height + viewportHeight - 300);
      const bounded = Math.max(0, Math.min(1, scrollPercent));
      setProgress(bounded);
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleScroll);
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const text = "Every event host knows the feeling. The stage lights are blinding. Hundreds of eyes are staring at you in anticipation. Suddenly, the guest speaker is delayed in traffic, the mic fails, or your schedule collapses. Average hosts panic. LimeLight hosts shine. With our intelligent voice-tracking scroll, real-time schedule compression, and situational AI fillers, you will own the room from the moment you step on stage.";
  const words = text.split(" ");
  const activeWordCount = Math.floor(progress * words.length);

  return (
    <div ref={containerRef} className="py-24 px-6 md:px-12 max-w-5xl mx-auto text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#4F46E5]/5 to-transparent blur-3xl -z-10" />
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/30 text-[#C9A84C] text-[10px] font-bold uppercase tracking-[0.2em] mb-6">
        <Sparkles className="w-3.5 h-3.5" /> Stage Under Pressure
      </div>
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl md:text-4xl lg:text-5xl font-serif font-bold leading-relaxed md:leading-loose tracking-wide text-left md:text-center select-none">
          {words.map((word, i) => {
            const isActive = i <= activeWordCount;
            return (
              <span 
                key={i} 
                className={`inline-block mr-2 md:mr-3 transition-all duration-300 ${
                  isActive 
                    ? 'text-white scale-105 font-medium drop-shadow-[0_0_12px_rgba(79,70,229,0.5)]' 
                    : 'text-[#F0F4FF]/10 scale-100'
                }`}
              >
                {word}
              </span>
            );
          })}
        </h2>
      </div>
      <div className="mt-8 text-xs font-mono text-[#F0F4FF]/30 tracking-wider">
        ↑ SCROLL DOWN TO READ WITH LIME_SPEED ENGINE ↑
      </div>
    </div>
  );
}

// Preset Scripts for Interactive Tutorial & How It Works
const PRESET_SCRIPTS = [
  {
    id: 'gala',
    title: '🏆 Charity Gala Opening',
    originalText: `Welcome ladies and gentlemen to the annual Golden Hope Charity Gala. Tonight we celebrate resilience. We celebrate community. Over the last decade, together we have raised over five million dollars for pediatric cancer research. But the work is far from finished. This evening, we hope to exceed our target of five hundred thousand dollars. We have a stellar lineup of guest performance stars, dynamic speakers, and an incredible live auction. Thank you for your hearts, your kindness, and your presence. Let us make this evening legendary.`,
    segments: [
      { id: 'seg-1', name: 'Host Welcome', duration: 120, text: 'Welcome ladies and gentlemen to the annual Golden Hope Charity Gala. Tonight we celebrate resilience. We celebrate community.' },
      { id: 'seg-2', name: 'Milestone Review', duration: 180, text: 'Over the last decade, together we have raised over five million dollars for pediatric cancer research. But the work is far from finished.' },
      { id: 'seg-3', name: 'Evening Agenda', duration: 150, text: 'This evening, we hope to exceed our target of five hundred thousand dollars. We have a stellar lineup of performance stars, speakers, and live auction.' },
      { id: 'seg-4', name: 'Sponsor Gratitude', duration: 90, text: 'Thank you for your hearts, your kindness, and your presence. Let us make this evening legendary.' }
    ]
  },
  {
    id: 'startup',
    title: '🚀 AI Innovation Demo Day',
    originalText: `Welcome to the Silicon Frontier Demo Day, where ten visionary startups are about to change the world. Over six hundred venture capitalists, partners, and technologists are here in this room. Today is not just about pitches — it is a showcase of raw human potential. Each founder has exactly four minutes to outline their disruption. We ask all judges to lock in their scores immediately following each presentation. Please ensure your mobile devices are set to silent. Let us welcome our first candidate to the mainstage.`,
    segments: [
      { id: 'seg-1', name: 'Opening Intro', duration: 90, text: 'Welcome to the Silicon Frontier Demo Day, where ten visionary startups are about to change the world.' },
      { id: 'seg-2', name: 'Audience Setting', duration: 120, text: 'Over six hundred venture capitalists, partners, and technologists are here in this room. Today is about showcasing raw human potential.' },
      { id: 'seg-3', name: 'Pitching Guidelines', duration: 120, text: 'Each founder has exactly four minutes to outline their disruption. Judges, please lock in your scores immediately.' },
      { id: 'seg-4', name: 'First Founder Call', duration: 60, text: 'Please ensure your mobile devices are set to silent. Let us welcome our first candidate to the mainstage.' }
    ]
  }
];

// Sample AI Fillers for Simulator
const AI_FILLERS = {
  delayed: [
    {
      option: 'A',
      title: '🎤 Engage with Interactive Poll',
      text: "While we wait for our next speaker's presentation deck to compile on our display, let's take a quick poll of the room. By a show of hands, how many of you here tonight came from outside of the state?"
    },
    {
      option: 'B',
      title: '💡 Event Sponsor Spotlight',
      text: "This sudden micro-pause gives me the perfect opportunity to shout out our gold sponsors, Apex Solutions. Without their support, this gorgeous staging wouldn't be possible tonight. A round of applause for Apex!"
    },
    {
      option: 'C',
      title: '🌟 Inspiring Anecdote',
      text: "You know, this reminds me of our very first event five years ago. We had a full power outage in the opening ten minutes! But the audience sang together in the dark. It taught us that the human spirit cannot be muted."
    }
  ],
  tech: [
    {
      option: 'A',
      title: '🎤 Playful Crowd banter',
      text: "Testing, one, two... Ah, the audio engineers are working their absolute magic behind the console right now. Let's hear it for the tech crew — the silent heroes of every event!"
    },
    {
      option: 'B',
      title: '🧠 Trivia Break',
      text: "While we recalibrate this frequency, here is a quick trivia question for the room. Who here knows the exact year the microchip was patented? Shout it out if you think you have it!"
    },
    {
      option: 'C',
      title: '📣 Speed Networking',
      text: "Since we're sorting this microphone level, take exactly thirty seconds to turn to the person on your right, introduce yourself, and share your primary goal for tonight's conference. Go!"
    }
  ]
};

// Custom Step-by-Step Interactive Tutorial for the Live Simulator
const TUTORIAL_STEPS = [
  {
    step: 0,
    title: "🎭 Choose Your Script",
    text: "Select 'Charity Gala' or 'AI Demo Day' script preset to load an event timeline.",
    highlight: "presets"
  },
  {
    step: 1,
    title: "⏱️ Squeeze the Schedule",
    text: "A speaker is late! Click '+60s' or '-30s' on a timeline segment to squeeze or expand its duration dynamically.",
    highlight: "timeline"
  },
  {
    step: 2,
    title: "🤖 Trigger AI Incident Rescue",
    text: "Audio failure or delay? Select 'Delayed' or 'Tech' triggers and click an option below to inject fallback fillers live!",
    highlight: "fillers"
  },
  {
    step: 3,
    title: "🎙️ Control Your Pace",
    text: "Adjust the WPM range slider, and click PLAY/PAUSE to watch the confidence monitor scroll in real-time.",
    highlight: "controls"
  }
];

// Self-operating core-feature live demonstration panel
function FeatureAnimationDemo() {
  const [activeWordIdx, setActiveWordIdx] = useState(0);
  const [pacingState, setPacingState] = useState<'perfect' | 'fast' | 'slow'>('perfect');
  const [waveformBars, setWaveformBars] = useState<number[]>(Array(15).fill(15));

  const demoText = "The spotlight is yours. LimeLight is listening to your voice in real-time. It automatically aligns the text to your speech, tracking your words as they are spoken. If you speed up, the coach reminds you to breathe. If you pause to connect with the audience, the scroll pauses with you. This is absolute control.";
  const words = demoText.split(" ");

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveWordIdx((prev) => {
        const next = (prev + 1) % words.length;
        if (next >= 12 && next < 19) {
          setPacingState('fast');
        } else if (next >= 19 && next < 25) {
          setPacingState('slow');
        } else {
          setPacingState('perfect');
        }
        return next;
      });

      setWaveformBars(Array(15).fill(0).map(() => Math.floor(Math.random() * 32) + 4));
    }, 280);

    return () => clearInterval(interval);
  }, [words.length]);

  return (
    <div className="w-full max-w-md bg-[#0D1233]/90 border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden group hover:border-[#4F46E5]/40 transition-colors duration-500 backdrop-blur-sm">
      <div className="absolute inset-0 bg-gradient-to-br from-[#4F46E5]/5 via-transparent to-[#C9A84C]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/5">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping absolute" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative" />
          <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest">LIVE AUDIO SYNC FEED</span>
        </div>
        <div className="text-[9px] font-mono text-[#F0F4FF]/40 bg-white/5 px-2 py-0.5 rounded border border-white/5">
          ENGINE: LIME_AUTO
        </div>
      </div>

      <div className="bg-[#050714] rounded-lg p-5 border border-white/5 h-40 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-[#050714] to-transparent pointer-events-none z-10" />
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#050714] to-transparent pointer-events-none z-10" />
        <div className="absolute left-0 right-0 h-10 top-1/2 -translate-y-1/2 bg-[#4F46E5]/10 border-y border-[#4F46E5]/20 pointer-events-none" />

        <div className="my-auto text-center select-none">
          <p className="text-sm font-serif leading-relaxed text-[#F0F4FF]/35">
            {words.map((word, index) => {
              const isActive = index === activeWordIdx;
              const isPast = index < activeWordIdx;
              
              let wordClass = "text-[#F0F4FF]/35 transition-all duration-150";
              if (isActive) {
                wordClass = "text-[#C9A84C] font-bold text-base scale-105 drop-shadow-[0_0_8px_rgba(201,168,76,0.6)]";
              } else if (isPast) {
                wordClass = "text-[#F0F4FF]/75";
              }
              
              return (
                <span key={index} className={`inline-block mx-1 ${wordClass}`}>
                  {word}
                </span>
              );
            })}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-black/40 border border-white/5 rounded-lg p-3 flex flex-col justify-between">
          <div className="text-[9px] font-mono text-[#F0F4FF]/40 uppercase">Pacing Coach</div>
          <div className="mt-1 flex items-center gap-1.5">
            {pacingState === 'perfect' && (
              <>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span className="text-[11px] font-mono font-bold text-emerald-400">130 WPM (Perfect)</span>
              </>
            )}
            {pacingState === 'fast' && (
              <>
                <AlertCircle className="w-4 h-4 text-amber-400 animate-pulse" />
                <span className="text-[11px] font-mono font-bold text-amber-400">185 WPM (Fast!)</span>
              </>
            )}
            {pacingState === 'slow' && (
              <>
                <AlertCircle className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span className="text-[11px] font-mono font-bold text-cyan-400">95 WPM (Slow!)</span>
              </>
            )}
          </div>
          <div className="text-[8px] font-mono text-white/30 mt-1">
            {pacingState === 'perfect' && "Maintain steady voice"}
            {pacingState === 'fast' && "Action: Speeding up!"}
            {pacingState === 'slow' && "Action: Dragging!"}
          </div>
        </div>

        <div className="bg-black/40 border border-white/5 rounded-lg p-3 flex flex-col justify-between">
          <div className="text-[9px] font-mono text-[#F0F4FF]/40 uppercase flex justify-between">
            <span>Voice Signal</span>
            <span className="text-emerald-400 font-bold">98% Sync</span>
          </div>
          <div className="mt-1 flex items-end justify-center gap-1 h-5">
            {waveformBars.map((h, i) => (
              <div 
                key={i} 
                className={`w-[2px] rounded-full transition-all duration-150 ${
                  pacingState === 'perfect' ? 'bg-[#C9A84C]' : pacingState === 'fast' ? 'bg-amber-400' : 'bg-cyan-400'
                }`}
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
          <div className="text-[8px] font-mono text-white/30 mt-1 text-center">
            Vocal monitoring active
          </div>
        </div>
      </div>

      <div className="mt-4 bg-black/20 p-3 rounded-lg border border-white/5">
        <div className="flex justify-between items-center text-[9px] font-mono text-[#F0F4FF]/40 uppercase mb-2">
          <span>Timeline Tracking Sequence</span>
          <span>Status</span>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs p-1.5 rounded bg-white/[0.02]">
            <span className="font-mono text-white/40 flex items-center gap-1.5">
              <Check className="w-3 h-3 text-emerald-400" /> 01. Host Welcome
            </span>
            <span className="text-[10px] font-mono text-white/30">Done</span>
          </div>
          <div className="flex justify-between items-center text-xs p-1.5 rounded bg-[#4F46E5]/10 border border-[#4F46E5]/20">
            <span className="font-mono text-white flex items-center gap-1.5 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> 02. Core Script Demo
            </span>
            <span className="text-[10px] font-mono text-[#C9A84C] font-bold">ACTIVE</span>
          </div>
          <div className="flex justify-between items-center text-xs p-1.5 rounded bg-white/[0.01]">
            <span className="font-mono text-white/40 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white/10" /> 03. AI Incident Rescue
            </span>
            <span className="text-[10px] font-mono text-white/20">Next</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // Parallax elements
  const [scrollY, setScrollY] = useState(0);

  // Mouse Spotlight Positions
  const [heroMouse, setHeroMouse] = useState({ x: 500, y: 300 });
  const [heroHovered, setHeroHovered] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroDimensions, setHeroDimensions] = useState({ width: 1000, height: 600 });

  // Guided Tutorial Mode
  const [tutorialActive, setTutorialActive] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  // Live Simulation state
  const [prompterPlaying, setPrompterPlaying] = useState(true);
  const [prompterSpeed, setPrompterSpeed] = useState(130); // WPM
  const [prompterWordIndex, setPrompterWordIndex] = useState(0);
  const [currentTimeLeft, setCurrentTimeLeft] = useState(720); // 12:00 in seconds
  const [selectedFillerCategory, setSelectedFillerCategory] = useState<'delayed' | 'tech'>('delayed');
  const [selectedFillerOption, setSelectedFillerOption] = useState<string | null>(null);
  
  // Script Simulator data
  const [activePreset, setActivePreset] = useState(PRESET_SCRIPTS[0]);
  const [simulatedSegments, setSimulatedSegments] = useState(PRESET_SCRIPTS[0].segments);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);
  
  // Custom sandbox script input
  const [sandboxScript, setSandboxScript] = useState(PRESET_SCRIPTS[1].originalText);
  const [isSandboxMode, setIsSandboxMode] = useState(false);
  const [sandboxSegments, setSandboxSegments] = useState<Array<{name: string, duration: number, text: string}>>([]);
  const [sandboxPlaying, setSandboxPlaying] = useState(false);
  const [sandboxSpeed, setSandboxSpeed] = useState(140);
  const [sandboxFontSize, setSandboxFontSize] = useState(36); // px
  const [sandboxElapsedTime, setSandboxElapsedTime] = useState(0);
  const [sandboxWordOffset, setSandboxWordOffset] = useState(0);
  
  // Toast notifications
  const [toasts, setToasts] = useState<Array<{id: string, text: string}>>([]);
  const [showLiveWorkspace, setShowLiveWorkspace] = useState(false);

  // Trigger Toast Notification Helper
  const showToast = (text: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Track global scroll for subtle animations
  // Track global scroll for subtle animations
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track Hero dimensions for precise diagonal spotlight vector math
  useEffect(() => {
    if (heroRef.current) {
      setHeroDimensions({
        width: heroRef.current.clientWidth,
        height: heroRef.current.clientHeight
      });
    }
    const handleResize = () => {
      if (heroRef.current) {
        setHeroDimensions({
          width: heroRef.current.clientWidth,
          height: heroRef.current.clientHeight
        });
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update Hero mouse coordinates
  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    setHeroMouse({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  // Simulation: Teleprompter automatic words progression
  useEffect(() => {
    let interval: any;
    if (prompterPlaying) {
      // Calculate delay based on Words Per Minute
      // 1 WPM = 1 word / 60 seconds = 60000 / WPM ms per word
      const delay = 60000 / prompterSpeed;
      interval = setInterval(() => {
        setPrompterWordIndex((prev) => {
          // Flatten text from current preset segment
          const textWords = activePreset.originalText.split(" ");
          if (prev >= textWords.length - 1) {
            return 0; // Loop back
          }
          return prev + 1;
        });
        
        // Simulating the time countdown
        setCurrentTimeLeft((prev) => {
          if (prev <= 10) return 720; // reset
          return prev - 1;
        });
      }, delay);
    }
    return () => clearInterval(interval);
  }, [prompterPlaying, prompterSpeed, activePreset]);

  // Handle preset script selection
  const handlePresetSelect = (presetId: string) => {
    const preset = PRESET_SCRIPTS.find(p => p.id === presetId);
    if (preset) {
      setActivePreset(preset);
      setSimulatedSegments(preset.segments);
      setPrompterWordIndex(0);
      setActiveSegmentIndex(0);
      showToast(`Loaded script: "${preset.title}"`);
      
      // Auto-advance tutorial Step 0 to Step 1
      if (tutorialActive && tutorialStep === 0) {
        setTutorialStep(1);
        showToast("Step 1 complete! Now modify a segment's duration.");
      }
    }
  };

  // Modify Simulated Timeline blocks (Expand/Shrink)
  const adjustSegmentTime = (segmentId: string, deltaSeconds: number) => {
    setSimulatedSegments(prev => {
      const updated = prev.map(seg => {
        if (seg.id === segmentId) {
          const newDur = Math.max(30, seg.duration + deltaSeconds);
          showToast(`"${seg.name}" adjusted by ${deltaSeconds > 0 ? '+' : ''}${deltaSeconds}s`);
          return { ...seg, duration: newDur };
        }
        return seg;
      });
      // Recalculate total countdown time
      const total = updated.reduce((sum, s) => sum + s.duration, 0);
      setCurrentTimeLeft(total);
      
      // Auto-advance tutorial Step 1 to Step 2
      if (tutorialActive && tutorialStep === 1) {
        setTutorialStep(2);
        showToast("Step 2 complete! Now let's trigger an AI Stage Rescue.");
      }
      
      return updated;
    });
  };

  // Simulate parsing custom script in "How It Works"
  const parseCustomScript = () => {
    if (!sandboxScript.trim()) {
      showToast("Please enter a valid script text first.");
      return;
    }
    // Simple parsing by sentences or paragraph chunks
    const paragraphs = sandboxScript.split('\n').filter(p => p.trim() !== "");
    const generated = paragraphs.map((para, idx) => {
      const wordsCount = para.split(" ").length;
      // Est. duration assuming 140 WPM
      const estDuration = Math.round((wordsCount / 140) * 60) + 10;
      return {
        name: `Segment ${idx + 1}: ${para.substring(0, 20)}...`,
        duration: Math.max(30, estDuration),
        text: para
      };
    });

    setSandboxSegments(generated);
    showToast(`Successfully parsed your script into ${generated.length} stage segments!`);
  };

  // Run Sandbox Teleprompter Timer
  useEffect(() => {
    let interval: any;
    if (sandboxPlaying && isSandboxMode) {
      const delay = 60000 / sandboxSpeed;
      interval = setInterval(() => {
        setSandboxWordOffset((prev) => prev + 1);
        setSandboxElapsedTime((prev) => prev + 1);
      }, delay);
    }
    return () => clearInterval(interval);
  }, [sandboxPlaying, isSandboxMode, sandboxSpeed]);

  // Close Stage Sandbox mode
  const exitSandboxMode = () => {
    setIsSandboxMode(false);
    setSandboxPlaying(false);
    setSandboxElapsedTime(0);
    setSandboxWordOffset(0);
    showToast("Exited Stage confidence screen.");
  };

  // Launch into Stage Sandbox
  const launchSandbox = () => {
    if (sandboxSegments.length === 0) {
      parseCustomScript();
    }
    setIsSandboxMode(true);
    setSandboxPlaying(true);
    setSandboxElapsedTime(0);
    setSandboxWordOffset(0);
    showToast("STAGE MODE INITIATED: Full confidence screen activated.");
  };

  // Escape key exits sandbox mode (footer text instructs users to press Escape)
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSandboxMode) {
        exitSandboxMode();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isSandboxMode]);

  // Inject filler direct into prompter simulator
  const injectFillerToPrompter = (fillerText: string, optionLetter: string) => {
    setSelectedFillerOption(optionLetter);
    // Overwrite simulated active content with filler temporarily
    const customizedPreset = {
      ...activePreset,
      originalText: `[ATTENTION ALL SECURED CHANNELS: LIME-CO-HOST AUTO FILLER INJECTED] ${fillerText} [RESUMING ORIGINAL SCRIPT IN FIVE SECONDS...]`
    };
    setActivePreset(customizedPreset);
    setPrompterWordIndex(0);
    showToast(`Injected AI Filler Option ${optionLetter} into prompter feed.`);
    
    // Auto-advance tutorial Step 2 to Step 3
    if (tutorialActive && tutorialStep === 2) {
      setTutorialStep(3);
      showToast("Step 3 complete! Finally, control your speaking pace.");
    }
    
    // Automatically revert in 15 seconds to original
    setTimeout(() => {
      const original = PRESET_SCRIPTS.find(p => p.id === activePreset.id) || PRESET_SCRIPTS[0];
      setActivePreset(original);
      setPrompterWordIndex(0);
      setSelectedFillerOption(null);
      showToast("Prompter resumed original host timeline.");
    }, 15000);
  };

  if (showLiveWorkspace) {
    return (
      <LiveStudioWorkspace
        onClose={() => setShowLiveWorkspace(false)}
        presetScripts={PRESET_SCRIPTS}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F2A] text-[#F0F4FF] font-sans overflow-x-hidden selection:bg-[#4F46E5] selection:text-white">
      
      {/* Toast Alert Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm">
        {toasts.map((toast) => (
          <div 
            key={toast.id} 
            className="flex items-center gap-3 px-4 py-3 bg-[#0D1233]/90 border border-[#4F46E5]/40 text-[#F0F4FF] rounded-lg shadow-xl backdrop-blur-md animate-slide-up"
            id={`toast-${toast.id}`}
          >
            <Sparkles className="w-4 h-4 text-[#C9A84C] shrink-0 animate-pulse" />
            <span className="text-xs font-mono">{toast.text}</span>
          </div>
        ))}
      </div>

      {/* Floating Stage Background Parallax Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div 
          className="absolute w-[500px] h-[500px] rounded-full bg-[#4F46E5]/5 blur-[120px] transition-transform duration-300"
          style={{ transform: `translate3d(${scrollY * 0.1}px, ${scrollY * 0.05}px, 0)` }}
        />
        <div 
          className="absolute right-10 top-1/4 w-[400px] h-[400px] rounded-full bg-[#C9A84C]/3 blur-[130px] transition-transform duration-300"
          style={{ transform: `translate3d(${-scrollY * 0.08}px, ${scrollY * 0.03}px, 0)` }}
        />
        {/* Soft vertical spotlights in the background */}
        <div className="absolute top-0 left-1/4 w-[2px] h-full bg-gradient-to-b from-[#4F46E5]/20 via-transparent to-transparent opacity-50 transform -skew-x-12" />
        <div className="absolute top-0 right-1/4 w-[1px] h-full bg-gradient-to-b from-[#C9A84C]/10 via-transparent to-transparent opacity-40 transform skew-x-12" />
      </div>

      {/* NAVBAR */}
      <nav id="navbar" className="sticky top-0 z-40 bg-[#0B0F2A]/85 backdrop-blur-md border-b border-white/5 px-6 md:px-12 py-4 flex justify-between items-center transition-all duration-300">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#C9A84C] flex items-center justify-center font-bold text-white shadow-lg">
            L
          </div>
          <span className="text-xl font-bold tracking-tight text-[#F0F4FF] flex items-center gap-1">
            Lime<span className="text-[#C9A84C]">Light</span> <span className="text-lg">🎤</span>
          </span>
        </div>
        <div className="hidden md:flex gap-8 items-center text-xs font-medium tracking-wider text-[#F0F4FF]/70 uppercase">
          <a href="#features" className="hover:text-white hover:drop-shadow-[0_0_6px_rgba(255,255,255,0.4)] transition-all">Features</a>
          <a href="#how-it-works" className="hover:text-white hover:drop-shadow-[0_0_6px_rgba(255,255,255,0.4)] transition-all">How it Works</a>
          <a href="#sandbox" className="hover:text-white hover:drop-shadow-[0_0_6px_rgba(255,255,255,0.4)] transition-all">Interactive Sandbox</a>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowLiveWorkspace(true)}
            className="text-xs font-bold uppercase tracking-wider px-4 py-2 bg-gradient-to-r from-[#4F46E5] to-[#C9A84C] hover:from-[#C9A84C] hover:to-[#4F46E5] text-white rounded-md shadow-md shadow-[#4F46E5]/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            Launch Live Studio 🎙️
          </button>
          <a 
            href="#sandbox" 
            className="text-xs font-bold uppercase tracking-wider px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-md border border-white/10 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Sandbox Mockup
          </a>
        </div>
      </nav>

      {/* HERO SECTION */}
      {/* HERO SECTION */}
      {(() => {
        // Spotlight vector projection calculations
        const originX = heroDimensions.width * 0.15;
        const originY = -30;
        const targetX = heroMouse.x;
        const targetY = heroMouse.y;
        
        const dx = targetX - originX;
        const dy = targetY - originY;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const px = -uy;
        const py = ux;
        
        const x1 = originX - px * 12;
        const y1 = originY - py * 12;
        const x2 = originX + px * 12;
        const y2 = originY + py * 12;
        const x3 = targetX + px * 110;
        const y3 = targetY + py * 110;
        const x4 = targetX - px * 110;
        const y4 = targetY - py * 110;
        
        const beamPoints = `${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4}`;

        return (
          <header 
            id="hero"
            ref={heroRef}
            onMouseMove={handleHeroMouseMove}
            onMouseEnter={() => setHeroHovered(true)}
            onMouseLeave={() => setHeroHovered(false)}
            className="relative min-h-[95vh] flex items-center justify-center px-6 md:px-12 py-20 overflow-hidden border-b border-white/5 select-none"
          >
            {/* Dark theatrical background masking */}
            <div 
              className="absolute inset-0 pointer-events-none z-10 transition-all duration-700"
              style={{
                background: heroHovered
                  ? `radial-gradient(circle 320px at ${heroMouse.x}px ${heroMouse.y}px, rgba(11, 15, 42, 0.1) 0%, rgba(11, 15, 42, 0.88) 55%, rgba(11, 15, 42, 0.98) 100%)`
                  : `radial-gradient(circle 400px at 50% 45%, rgba(11, 15, 42, 0.15) 0%, rgba(11, 15, 42, 0.85) 60%, rgba(11, 15, 42, 0.96) 100%)`
              }}
            />

            {/* Dynamic Overhead Theatrical Light Beam Projection */}
            <svg className="absolute inset-0 pointer-events-none z-10 w-full h-full mix-blend-screen">
              <defs>
                <linearGradient id="spotlightBeamGrad" x1={originX} y1={originY} x2={targetX} y2={targetY} gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.45" />
                  <stop offset="35%" stopColor="#6366F1" stopOpacity="0.25" />
                  <stop offset="70%" stopColor="#C9A84C" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#C9A84C" stopOpacity="0.01" />
                </linearGradient>
                <radialGradient id="spotlightLuminousCore" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.35" />
                  <stop offset="40%" stopColor="#4F46E5" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </radialGradient>
                <filter id="theatricalGlow">
                  <feGaussianBlur stdDeviation="28" />
                </filter>
              </defs>

              {/* The projection beam cone */}
              <polygon
                points={beamPoints}
                fill="url(#spotlightBeamGrad)"
                filter="url(#theatricalGlow)"
                className="transition-all duration-150"
              />

              {/* Luminous spot floor dust highlight */}
              <circle
                cx={targetX}
                cy={targetY}
                r="160"
                fill="url(#spotlightLuminousCore)"
                filter="url(#theatricalGlow)"
                className="transition-all duration-150"
              />
            </svg>

            {/* Parallax Background Layers creating deep stage depth */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
              {/* Layer 1: Slow-moving gold-hued theatrical dust particles */}
              <div 
                className="absolute inset-0 opacity-20"
                style={{
                  transform: `translateY(${scrollY * 0.12}px)`,
                  backgroundImage: `radial-gradient(#C9A84C 1px, transparent 1px)`,
                  backgroundSize: '36px 36px',
                }}
              />

              {/* Layer 2: Fast-moving glowing cyan/blue ambient flares */}
              <div 
                className="absolute top-[20%] left-[10%] w-96 h-96 rounded-full bg-[#4F46E5]/5 blur-[120px]"
                style={{
                  transform: `translateY(${scrollY * 0.28}px)`,
                }}
              />
              <div 
                className="absolute bottom-[10%] right-[15%] w-80 h-80 rounded-full bg-[#C9A84C]/5 blur-[100px]"
                style={{
                  transform: `translateY(${scrollY * -0.15}px)`,
                }}
              />

              {/* Layer 3: Ultra-slow-moving horizontal stage guides */}
              <div 
                className="absolute inset-0 opacity-[0.03]"
                style={{
                  transform: `translateY(${scrollY * -0.06}px)`,
                }}
              >
                <div 
                  className="h-full w-full" 
                  style={{ 
                    backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.15) 1px, transparent 1px)',
                    backgroundSize: '120px 120px'
                  }} 
                />
              </div>
            </div>

            {/* Glowing spotlight rig source icon indicator */}
            <div 
              className="absolute top-4 z-20 pointer-events-none bg-gradient-to-b from-[#4F46E5] to-[#C9A84C] p-1.5 rounded-full shadow-[0_0_15px_rgba(79,70,229,0.5)] transition-all duration-500"
              style={{
                left: `${originX}px`,
                transform: 'translateX(-50%)',
                opacity: heroHovered ? 0.9 : 0.4
              }}
            >
              <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-7xl w-full mx-auto relative z-20">
              
              {/* Hero Content (Left) */}
              <div className="lg:col-span-6 flex flex-col justify-center text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4F46E5]/10 border border-[#4F46E5]/30 text-[#4F46E5] text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-6 w-fit">
                  <span className="w-2 h-2 rounded-full bg-[#4F46E5] animate-pulse"></span> 
                  Live Event Intelligence
                </div>
                
                <h1 className="text-5xl md:text-7xl lg:text-[80px] font-serif font-bold leading-[1.05] tracking-tight mb-6">
                  Own the Stage.<br/>
                  <span className="text-[#C9A84C] relative inline-block">
                    Every Time.
                    <span className="absolute bottom-1 left-0 w-full h-[3px] bg-gradient-to-r from-[#C9A84C] to-transparent rounded-full"></span>
                  </span>
                </h1>

                <p className="text-base md:text-lg text-[#F0F4FF]/75 max-w-lg leading-relaxed mb-8">
                  LimeLight is your AI-powered stage co-host — parsing your script, coaching your vocal pace, and rescuing your performance when the schedule falls apart.
                </p>

                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={() => setShowLiveWorkspace(true)}
                    className="px-6 py-3.5 bg-gradient-to-r from-[#4F46E5] to-[#C9A84C] hover:from-[#C9A84C] hover:to-[#4F46E5] text-white font-bold rounded-lg shadow-lg shadow-[#4F46E5]/30 flex items-center gap-2 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-white" />
                    ENTER LIVE PRODUCTION STUDIO ⚡
                  </button>
                  <a 
                    href="#sandbox" 
                    className="px-6 py-3.5 bg-transparent border border-[#F0F4FF]/20 hover:border-white/40 text-white font-medium rounded-lg hover:bg-white/5 transition-all text-sm flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 text-[#C9A84C]" />
                    Sandbox Mockup
                  </a>
                </div>

                <div className="mt-10 flex items-center gap-6 text-xs text-[#F0F4FF]/40 font-mono">
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C9A84C]" /> No login required
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C9A84C]" /> Fully local prompter engine
                  </span>
                </div>
              </div>

              {/* Glowing Confidence Monitor Widget (Right) */}
              <div className="lg:col-span-6 flex items-center justify-center">
                <div className="w-full max-w-lg bg-[#0D1233]/90 border border-white/10 rounded-2xl p-6 shadow-2xl relative backdrop-blur-sm group hover:border-[#4F46E5]/40 transition-colors duration-500">
                  
                  {/* Decorative top handles of confidence screen */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1C2355] border border-white/10 px-4 py-0.5 rounded-full text-[8px] font-mono tracking-widest text-[#C9A84C] uppercase flex items-center gap-1.5">
                    <Wifi className="w-2 h-2 text-green-400 animate-pulse" /> LIME_CON_SYS v3.4
                  </div>

                  {/* Status Header */}
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping absolute"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 relative"></span>
                      <span className="text-[10px] font-mono tracking-wider text-[#F0F4FF]/50 uppercase">Live Analysis Mode</span>
                    </div>
                    <div className="text-[11px] font-mono text-[#C9A84C] flex items-center gap-1.5 bg-[#C9A84C]/5 px-2 py-0.5 rounded border border-[#C9A84C]/20">
                      <Clock className="w-3 h-3 animate-spin" style={{ animationDuration: '6s' }} /> 
                      <span>
                        {Math.floor(currentTimeLeft / 60).toString().padStart(2, '0')}:
                        {(currentTimeLeft % 60).toString().padStart(2, '0')} remaining
                      </span>
                    </div>
                  </div>
                  
                  {/* Live Scrolling Teleprompter View */}
                  <div className="bg-[#050714] rounded-lg p-5 border border-white/5 h-44 overflow-hidden relative flex flex-col justify-center">
                    {/* Visual fade masks top & bottom */}
                    <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-[#050714] to-transparent pointer-events-none z-10" />
                    <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#050714] to-transparent pointer-events-none z-10" />
                    
                    {/* Active Indicator Bar */}
                    <div className="absolute left-0 right-0 h-10 bg-[#4F46E5]/10 border-y border-[#4F46E5]/20 pointer-events-none" />

                    <div className="space-y-3 transition-transform duration-300 text-center select-none">
                      {/* Word-by-word highlighted text rendering */}
                      <p className="text-lg md:text-xl font-serif text-[#F0F4FF]/25 leading-relaxed">
                        {activePreset.originalText.split(" ").map((word, index) => {
                          const isActive = index === prompterWordIndex;
                          const isPast = index < prompterWordIndex;
                          
                          let wordClass = "text-[#F0F4FF]/30 transition-all duration-150";
                          if (isActive) {
                            wordClass = "text-[#C9A84C] font-bold text-2xl scale-105 drop-shadow-[0_0_8px_rgba(201,168,76,0.5)]";
                          } else if (isPast) {
                            wordClass = "text-[#F0F4FF]/65";
                          }
                          
                          return (
                            <span key={index} className={`inline-block mx-1 ${wordClass}`}>
                              {word}
                            </span>
                          );
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Dynamic Live Coach Interface */}
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <div className="bg-[#12183D] border border-white/5 rounded-lg p-3 text-center">
                      <div className="text-[9px] uppercase tracking-wider text-[#F0F4FF]/40 mb-1">Pacing Coach</div>
                      <div className="flex items-center justify-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-xs font-mono font-bold text-emerald-400">135 WPM</span>
                      </div>
                      <div className="text-[8px] font-mono text-emerald-400/80 mt-1">Perfect Pace</div>
                    </div>

                    <div className="bg-[#12183D] border border-white/5 rounded-lg p-3 text-center">
                      <div className="text-[9px] uppercase tracking-wider text-[#F0F4FF]/40 mb-1">Stage Segment</div>
                      <div className="text-xs font-mono font-bold text-[#C9A84C] truncate">
                        {simulatedSegments[activeSegmentIndex]?.name || "Welcome Speech"}
                      </div>
                      <div className="text-[8px] font-mono text-[#F0F4FF]/50 mt-1">
                        Est. {simulatedSegments[activeSegmentIndex]?.duration}s
                      </div>
                    </div>

                    <div className="bg-[#12183D] border border-white/5 rounded-lg p-3 text-center">
                      <div className="text-[9px] uppercase tracking-wider text-[#F0F4FF]/40 mb-1">Confidence Rating</div>
                      <div className="text-xs font-mono font-bold text-[#F0F4FF] flex items-center justify-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#C9A84C]" /> 98%
                      </div>
                      <div className="text-[8px] font-mono text-emerald-400/80 mt-1">Podium Lock</div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 flex justify-between items-center text-xs">
                    <span className="text-[#F0F4FF]/40 font-mono">Live Demo Interactive Widget</span>
                    <a href="#live-demo" className="text-[#4F46E5] hover:text-[#6366F1] font-mono flex items-center gap-1 font-bold">
                      Try Controls <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

            </div>
          </header>
        );
      })()}

      {/* THE TELEPROMPTER SCROLL WORD REVEAL */}
      <section className="bg-[#07091B]/80 border-y border-white/5 relative">
        <ScrollPrompter />
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24 px-6 md:px-12 max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4F46E5]/10 border border-[#4F46E5]/30 text-[#4F46E5] text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-4">
            Feature Catalog
          </div>
          <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight mb-4">
            Designed for the Brightest Stages.
          </h2>
          <p className="text-[#F0F4FF]/60 text-base md:text-lg max-w-2xl mx-auto">
            Under hot lights, elegance and reliability are the only metrics that matter. LimeLight delivers rock-solid utility designed by live producers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <RevealCard direction="left" delay={100}>
            <div className="h-full p-8 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-[#4F46E5]/30 hover:bg-white/[0.04] transition-all duration-300 group relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#4F46E5]/5 rounded-full blur-2xl pointer-events-none group-hover:bg-[#4F46E5]/10 transition-all duration-300" />
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#4F46E5]/10 border border-[#4F46E5]/20 flex items-center justify-center text-2xl mb-6 shadow-inner group-hover:scale-110 transition-transform">
                  🎙️
                </div>
                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                  Smart Teleprompter
                  <span className="text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-400/20">
                    Voice Lock
                  </span>
                </h3>
                <p className="text-sm text-[#F0F4FF]/65 leading-relaxed mb-6">
                  LimeLight monitors your speaking rate in real-time. The text automatically scrolls as you talk, matching your natural delivery, and locking when you improvise.
                </p>
              </div>
              <ul className="space-y-2.5 text-xs text-[#F0F4FF]/50 border-t border-white/5 pt-4 font-mono">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" /> Real-time vocal auto-align
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" /> Fully customizable spacing
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" /> High-contrast eye protection
                </li>
              </ul>
            </div>
          </RevealCard>

          <RevealCard direction="up" delay={200}>
            <div className="h-full p-8 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-[#4F46E5]/30 hover:bg-white/[0.04] transition-all duration-300 group relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#C9A84C]/3 rounded-full blur-2xl pointer-events-none group-hover:bg-[#C9A84C]/6 transition-all duration-300" />
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center text-2xl mb-6 shadow-inner group-hover:scale-110 transition-transform">
                  ⏱️
                </div>
                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                  Dynamic Timeline
                  <span className="text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20">
                    Adaptive
                  </span>
                </h3>
                <p className="text-sm text-[#F0F4FF]/65 leading-relaxed mb-6">
                  Did a guest slide overrun their time limit? Compress upcoming speech segments dynamically. LimeLight recalculates countdown boundaries instantly on-stage.
                </p>
              </div>
              <ul className="space-y-2.5 text-xs text-[#F0F4FF]/50 border-t border-white/5 pt-4 font-mono">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5]" /> Interactive squeeze and expand
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5]" /> Dynamic countdown alerts
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5]" /> Direct event producer remote Sync
                </li>
              </ul>
            </div>
          </RevealCard>

          <RevealCard direction="right" delay={300}>
            <div className="h-full p-8 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-[#4F46E5]/30 hover:bg-white/[0.04] transition-all duration-300 group relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#4F46E5]/5 rounded-full blur-2xl pointer-events-none group-hover:bg-[#4F46E5]/10 transition-all duration-300" />
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#4F46E5]/10 border border-[#4F46E5]/20 flex items-center justify-center text-2xl mb-6 shadow-inner group-hover:scale-110 transition-transform">
                  🤖
                </div>
                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                  AI Filler Generator
                  <span className="text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-400/20">
                    Context Prompt
                  </span>
                </h3>
                <p className="text-sm text-[#F0F4FF]/65 leading-relaxed mb-6">
                  Never suffer through awkward dead air. When gaps arise, press one key to generate three contextual, professional script blocks tailored directly to your event topic.
                </p>
              </div>
              <ul className="space-y-2.5 text-xs text-[#F0F4FF]/50 border-t border-white/5 pt-4 font-mono">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" /> Context-driven joke & trivia banks
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" /> Seamless teleprompter overlay injection
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" /> Multiple tones (Humorous, formal, alert)
                </li>
              </ul>
            </div>
          </RevealCard>

        </div>
      </section>

      {/* ANIMATED PULSE CORE FEATURE DEMONSTRATION SECTION */}
      <section className="py-24 bg-[#0A0D24] border-b border-white/5 relative z-10 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/4 w-[350px] h-[350px] rounded-full bg-[#4F46E5]/5 blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[250px] h-[250px] rounded-full bg-[#C9A84C]/5 blur-[90px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Explanatory Content with Sliding Feature Sub-cards */}
            <div className="lg:col-span-7 text-left space-y-8">
              <RevealCard direction="left" delay={100}>
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4F46E5]/10 border border-[#4F46E5]/30 text-[#4F46E5] text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-4">
                    Active Telepresence
                  </div>
                  <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight mb-4">
                    Witness Real-Time Stage Alignment.
                  </h2>
                  <p className="text-[#F0F4FF]/70 text-sm md:text-base leading-relaxed">
                    Under theatrical pressures, every syllable counts. Our core audio syncer is designed to continuously align script structures as you deliver your presentation, adapting automatically to speed shifts and pausing dynamically with your pacing.
                  </p>
                </div>
              </RevealCard>

              {/* Sub-cards that slide in on scroll */}
              <div className="space-y-4">
                <RevealCard direction="left" delay={200}>
                  <div className="p-4 rounded-xl bg-white/[0.01] border border-white/5 flex items-start gap-4 hover:border-white/10 transition-colors">
                    <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 font-mono text-xs font-bold shrink-0">
                      SYNC
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white mb-1">Interactive Teleprompter Auto-Scroll</h4>
                      <p className="text-xs text-[#F0F4FF]/55 leading-relaxed">
                        Highlighted words illuminate one by one, keeping the active segment centered on the host monitor as voice streams match standard speech models.
                      </p>
                    </div>
                  </div>
                </RevealCard>

                <RevealCard direction="left" delay={300}>
                  <div className="p-4 rounded-xl bg-white/[0.01] border border-white/5 flex items-start gap-4 hover:border-white/10 transition-colors">
                    <div className="p-2.5 rounded-lg bg-[#C9A84C]/10 text-[#C9A84C] font-mono text-xs font-bold shrink-0">
                      PACE
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white mb-1">Live Vocal Coach Assistance</h4>
                      <p className="text-xs text-[#F0F4FF]/55 leading-relaxed">
                        Automatic pace calculation gives prompt feedback warnings. If you read over 170 WPM, warning signals suggest checking breathing loops to secure command.
                      </p>
                    </div>
                  </div>
                </RevealCard>

                <RevealCard direction="left" delay={400}>
                  <div className="p-4 rounded-xl bg-white/[0.01] border border-white/5 flex items-start gap-4 hover:border-white/10 transition-colors">
                    <div className="p-2.5 rounded-lg bg-[#4F46E5]/10 text-[#4F46E5] font-mono text-xs font-bold shrink-0">
                      RESCUE
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white mb-1">Smart Event Timeline Tracking</h4>
                      <p className="text-xs text-[#F0F4FF]/55 leading-relaxed">
                        Segment sequences update live. Active segments track current countdown metrics, warning stage producers if speech blocks begin sliding or drifting.
                      </p>
                    </div>
                  </div>
                </RevealCard>
              </div>
            </div>

            {/* Right Column: Beautiful Self-operating simulated prompter panel */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <RevealCard direction="right" delay={250}>
                <div className="relative">
                  {/* Outer stage spotlight element casting directly down on this panel */}
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-[#C9A84C]/40 to-transparent blur-sm animate-pulse" />
                  <FeatureAnimationDemo />
                </div>
              </RevealCard>
            </div>

          </div>
        </div>
      </section>

      {/* BAKE-IN LIVE DEMO INTERACTIVE PLAYGROUND */}
      <section id="live-demo" className="py-24 bg-[#07091B]/60 border-y border-white/5 relative">
        <div className="absolute inset-0 bg-radial-gradient from-[#4F46E5]/5 via-transparent to-transparent opacity-50 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Interactive Demo Left Description */}
            <div className="lg:col-span-5 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/30 text-[#C9A84C] text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-4">
                Sandbox Simulator
              </div>
              <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight mb-6">
                Try the LimeLight Control Console.
              </h2>
              <p className="text-[#F0F4FF]/75 text-sm md:text-base leading-relaxed mb-6">
                Interact with the dynamic teleprompter engine below. Select different event scripts, simulate real-time timeline squeezes when speakers run late, or trigger context-aware AI Fillers.
              </p>

              {/* Guided Walkthrough HUD Controller */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-mono uppercase text-[#F0F4FF]/40">Production Assistant HUD:</span>
                  <button
                    onClick={() => {
                      setTutorialActive(!tutorialActive);
                      setTutorialStep(0);
                      showToast(tutorialActive ? "Walkthrough Deactivated." : "Guided Walkthrough Initiated! Follow step 1 below.");
                    }}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border transition-all duration-300 flex items-center gap-1.5 ${
                      tutorialActive 
                        ? 'bg-[#C9A84C]/25 border-[#C9A84C] text-[#C9A84C] animate-pulse shadow-[0_0_12px_rgba(201,168,76,0.3)]'
                        : 'bg-white/5 border-white/10 text-[#F0F4FF]/65 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C9A84C]" />
                    {tutorialActive ? "WALKTHROUGH ACTIVE" : "START GUIDED WALKTHROUGH"}
                  </button>
                </div>
                
                {tutorialActive && (
                  <div className="bg-[#4F46E5]/15 border border-[#4F46E5]/40 p-4 rounded-xl relative overflow-hidden animate-slide-up">
                    <div className="absolute top-0 right-0 px-2.5 py-0.5 bg-[#4F46E5] text-white text-[8px] font-mono rounded-bl font-bold uppercase">
                      Step {tutorialStep + 1} of 4
                    </div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5 mb-1">
                      {TUTORIAL_STEPS[tutorialStep].title}
                    </h4>
                    <p className="text-xs text-[#F0F4FF]/80 leading-relaxed mb-3">
                      {TUTORIAL_STEPS[tutorialStep].text}
                    </p>
                    <div className="flex justify-between items-center pt-2 border-t border-white/5">
                      <button
                        onClick={() => {
                          setTutorialActive(false);
                          showToast("Walkthrough terminated.");
                        }}
                        className="text-[10px] font-mono text-white/40 hover:text-white"
                      >
                        Exit Guide
                      </button>
                      <div className="flex gap-2">
                        {tutorialStep > 0 && (
                          <button
                            onClick={() => setTutorialStep((prev) => prev - 1)}
                            className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] text-white font-mono hover:bg-white/10"
                          >
                            Back
                          </button>
                        )}
                        {tutorialStep < 3 ? (
                          <button
                            onClick={() => {
                              setTutorialStep((prev) => prev + 1);
                              showToast(`Advanced to Step ${tutorialStep + 2}`);
                            }}
                            className="px-2.5 py-0.5 rounded bg-[#C9A84C] text-[#0B0F2A] font-bold text-[9px] font-mono hover:bg-[#E5C158]"
                          >
                            Next Step
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setTutorialActive(false);
                              showToast("Congratulations! You've mastered the LimeLight Live Console!");
                            }}
                            className="px-2.5 py-0.5 rounded bg-emerald-500 text-white font-bold text-[9px] font-mono hover:bg-emerald-600"
                          >
                            Finish 🎉
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Real Preset Selector Buttons */}
              <div className="space-y-4 mb-8">
                <div className="text-xs font-mono uppercase text-[#F0F4FF]/50 tracking-wider">Select Live Script Sample:</div>
                <div className="flex gap-3">
                  {PRESET_SCRIPTS.map((preset) => {
                    const isHighlighted = tutorialActive && TUTORIAL_STEPS[tutorialStep].highlight === 'presets';
                    return (
                      <button
                        key={preset.id}
                        onClick={() => handlePresetSelect(preset.id)}
                        className={`px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all flex items-center gap-2 border ${
                          activePreset.id === preset.id
                            ? 'bg-[#4F46E5]/10 border-[#4F46E5] text-[#F0F4FF]'
                            : 'bg-white/[0.02] border-white/10 text-[#F0F4FF]/60 hover:border-white/20 hover:text-white'
                        } ${
                          isHighlighted
                            ? 'ring-2 ring-[#C9A84C] border-[#C9A84C] scale-[1.03] shadow-[0_0_15px_rgba(201,168,76,0.3)] animate-pulse'
                            : ''
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5 text-[#C9A84C]" />
                        {preset.title.split(' ')[1] || preset.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* AI Filler Scenario Selector */}
              <div className={`space-y-3 transition-all ${
                tutorialActive && TUTORIAL_STEPS[tutorialStep].highlight === 'fillers'
                  ? 'ring-2 ring-[#C9A84C] border-[#C9A84C] p-2 rounded-xl bg-[#C9A84C]/5 shadow-[0_0_15px_rgba(201,168,76,0.2)]'
                  : ''
              }`}>
                <div className="text-xs font-mono uppercase text-[#F0F4FF]/50 tracking-wider">Select AI Incident Trigger:</div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      setSelectedFillerCategory('delayed');
                      setSelectedFillerOption(null);
                      showToast("Configured AI Filler: Delayed guest speaker");
                    }}
                    className={`p-3 rounded-lg text-left transition-all border ${
                      selectedFillerCategory === 'delayed'
                        ? 'bg-[#12183D] border-[#4F46E5] text-white shadow-md'
                        : 'bg-white/[0.01] border-white/5 text-[#F0F4FF]/50 hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="text-xs font-bold text-white mb-0.5">⏱️ Speaker Delayed</div>
                    <div className="text-[10px] text-[#F0F4FF]/40 leading-snug">Generate smooth guest fill dialogue</div>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedFillerCategory('tech');
                      setSelectedFillerOption(null);
                      showToast("Configured AI Filler: Audio technical issues");
                    }}
                    className={`p-3 rounded-lg text-left transition-all border ${
                      selectedFillerCategory === 'tech'
                        ? 'bg-[#12183D] border-[#4F46E5] text-white shadow-md'
                        : 'bg-white/[0.01] border-white/5 text-[#F0F4FF]/50 hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="text-xs font-bold text-white mb-0.5">🎙️ Microphone Glitch</div>
                    <div className="text-[10px] text-[#F0F4FF]/40 leading-snug">Generate playful tech crew banter</div>
                  </button>
                </div>
              </div>

            </div>

            {/* Interactive Demo Interface Console (Right) */}
            <div className="lg:col-span-7 bg-[#090D24] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
              <div className="bg-[#12183D] px-6 py-4 border-b border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest">LIVE DESK SIMULATOR</span>
                </div>
                <div className="flex items-center gap-3">
                  {/* SPEED WPM CONFIG */}
                  <div className="flex items-center gap-2 bg-black/30 px-3 py-1 rounded border border-white/5">
                    <span className="text-[10px] font-mono text-white/50 uppercase">Speed:</span>
                    <span className="text-xs font-mono font-bold text-[#C9A84C]">{prompterSpeed} WPM</span>
                  </div>
                </div>
              </div>

              {/* Master layout for Simulator: Timeline + Active Monitor */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-1 p-4">
                
                {/* Left pane: Dynamic Timeline list */}
                <div className="md:col-span-5 bg-black/20 rounded-lg p-3 space-y-2.5 max-h-96 overflow-y-auto">
                  <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider text-white/40 mb-1 border-b border-white/5 pb-1">
                    <span>Segment Timeline</span>
                    <span>Action</span>
                  </div>
                  
                  {simulatedSegments.map((seg, index) => {
                    const isActive = index === activeSegmentIndex;
                    const isHighlighted = tutorialActive && TUTORIAL_STEPS[tutorialStep].highlight === 'timeline';
                    return (
                      <div 
                        key={seg.id} 
                        onClick={() => {
                          setActiveSegmentIndex(index);
                          const wordsInPrior = activePreset.originalText.split(" ")
                            .slice(0, index * 8) // estimated skip
                            .length;
                          setPrompterWordIndex(wordsInPrior);
                          showToast(`Snapped prompter to: "${seg.name}"`);
                        }}
                        className={`p-2.5 rounded border transition-all cursor-pointer text-left relative ${
                          isActive 
                            ? 'bg-[#4F46E5]/15 border-[#4F46E5] text-white shadow-inner' 
                            : 'bg-white/[0.01] border-white/5 text-[#F0F4FF]/50 hover:bg-white/[0.03] hover:text-[#F0F4FF]'
                        } ${
                          isHighlighted 
                            ? 'ring-2 ring-indigo-500 border-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.3)] animate-pulse scale-[1.01]' 
                            : ''
                        }`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-[11px] font-bold font-serif truncate max-w-[110px]">{seg.name}</span>
                          <span className="text-[10px] font-mono text-[#C9A84C] shrink-0">
                            {Math.floor(seg.duration / 60)}m {seg.duration % 60}s
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-white/5">
                          <span className="text-[8px] font-mono uppercase text-white/40">Squeeze script:</span>
                          <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                            <button 
                              onClick={() => adjustSegmentTime(seg.id, -30)}
                              className="px-1.5 py-0.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[8px] font-mono border border-red-500/20"
                              title="Shrink by 30 seconds"
                            >
                              -30s
                            </button>
                            <button 
                              onClick={() => adjustSegmentTime(seg.id, 60)}
                              className="px-1.5 py-0.5 rounded bg-[#C9A84C]/10 hover:bg-[#C9A84C]/20 text-[#C9A84C] text-[8px] font-mono border border-[#C9A84C]/20"
                              title="Expand by 60 seconds"
                            >
                              +60s
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right pane: Active Prompter Monitor & Filler Injector */}
                <div className="md:col-span-7 flex flex-col justify-between gap-4">
                  {/* Teleprompter Box */}
                  <div className="bg-[#050714] rounded-lg p-4 border border-white/5 h-48 overflow-y-auto relative scrollbar-none flex flex-col justify-between">
                    <div className="flex justify-between items-center text-[9px] font-mono text-white/30 border-b border-white/5 pb-1">
                      <span>PODIUM MAIN DISPLAY</span>
                      <span>FONT: HIGH CONTRAST</span>
                    </div>

                    <div className="my-auto py-2 text-center select-none">
                      <p className="text-base font-serif leading-relaxed text-[#F0F4FF]/80">
                        {activePreset.originalText.split(" ").map((word, i) => {
                          const isActive = i === prompterWordIndex;
                          const isBefore = i < prompterWordIndex;
                          return (
                            <span 
                              key={i} 
                              className={`inline-block mx-0.5 transition-all duration-150 ${
                                isActive 
                                  ? 'text-[#C9A84C] font-bold text-lg drop-shadow-[0_0_8px_rgba(201,168,76,0.6)] border-b border-[#C9A84C]' 
                                  : isBefore 
                                    ? 'text-[#F0F4FF]/40' 
                                    : 'text-[#F0F4FF]'
                              }`}
                            >
                              {word}
                            </span>
                          );
                        })}
                      </p>
                    </div>

                    <div className="flex justify-between items-center text-[9px] font-mono text-white/30 border-t border-white/5 pt-1">
                      <span>WPM Speed: {prompterSpeed}</span>
                      <span>Seg: {activeSegmentIndex + 1}/{simulatedSegments.length}</span>
                    </div>
                  </div>

                  {/* Teleprompter Playback Speed controls */}
                  <div className={`p-3 rounded-lg flex items-center justify-between gap-4 transition-all ${
                    tutorialActive && TUTORIAL_STEPS[tutorialStep].highlight === 'controls'
                      ? 'ring-2 ring-emerald-500 bg-emerald-500/10 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                      : 'bg-black/20'
                  }`}>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setPrompterPlaying(!prompterPlaying);
                          showToast(prompterPlaying ? "Prompter Paused." : "Prompter Playing.");
                        }}
                        className={`p-2.5 rounded-md flex items-center justify-center transition-all ${
                          prompterPlaying 
                            ? 'bg-[#C9A84C] text-[#0B0F2A] hover:bg-[#E5C158]' 
                            : 'bg-emerald-500 text-white hover:bg-emerald-600'
                        }`}
                      >
                        {prompterPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <button 
                        onClick={() => {
                          setPrompterWordIndex(0);
                          setCurrentTimeLeft(720);
                          showToast("Reset prompter loop.");
                        }}
                        className="p-2.5 rounded-md bg-white/5 hover:bg-white/10 text-white border border-white/10 flex items-center justify-center transition-all"
                        title="Reset Timeline"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex-grow flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-[#C9A84C]" />
                      <input 
                        type="range" 
                        min="100" 
                        max="240" 
                        value={prompterSpeed} 
                        onChange={(e) => setPrompterSpeed(Number(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#4F46E5]" 
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Bottom Pane: Instant AI Filler Options display */}
              <div className="bg-[#12183D] border-t border-white/10 p-4">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F0F4FF]">
                    <Sparkles className="w-4 h-4 text-[#C9A84C]" />
                    <span>LIME_AI ASSISTANT OPTIONS:</span>
                  </div>
                  <span className="text-[10px] font-mono text-[#F0F4FF]/40">Click option to inject live into feed</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {AI_FILLERS[selectedFillerCategory].map((f) => (
                    <button
                      key={f.option}
                      onClick={() => injectFillerToPrompter(f.text, f.option)}
                      className={`p-3 text-left rounded-lg transition-all border text-xs relative ${
                        selectedFillerOption === f.option
                          ? 'bg-[#4F46E5]/20 border-[#C9A84C] text-white shadow-lg'
                          : 'bg-black/30 border-white/5 hover:border-white/10 text-[#F0F4FF]/70 hover:text-white'
                      }`}
                    >
                      <span className="absolute top-2 right-2 bg-[#C9A84C]/10 text-[#C9A84C] px-1.5 py-0.5 rounded text-[8px] font-mono border border-[#C9A84C]/20">
                        Opt {f.option}
                      </span>
                      <div className="font-bold mb-1 truncate pr-8">{f.title}</div>
                      <p className="text-[10px] text-[#F0F4FF]/50 leading-relaxed line-clamp-2">
                        {f.text}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-24 px-6 md:px-12 max-w-7xl mx-auto relative">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4F46E5]/10 border border-[#4F46E5]/30 text-[#4F46E5] text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-4">
            Workflow Journey
          </div>
          <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight mb-4">
            Three Steps to Podium Perfection.
          </h2>
          <p className="text-[#F0F4FF]/60 text-base md:text-lg max-w-xl mx-auto">
            From raw script to final applause. Here is how LimeLight serves as your executive backup under stage pressure.
          </p>
        </div>

        {/* Horizontal steps design with genuine interactivity! */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
          
          {/* Step 1 */}
          <RevealCard direction="left" delay={100}>
            <div className="h-full p-8 rounded-2xl bg-[#0D1233]/80 border border-white/5 hover:border-[#4F46E5]/20 transition-all flex flex-col justify-between relative">
              <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-[#4F46E5] text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-[#4F46E5]/30">
                1
              </div>
              <div>
                <div className="text-[10px] font-mono text-[#C9A84C] uppercase tracking-wider mb-2">Stage Prep</div>
                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                  Paste / Upload Script
                </h3>
                <p className="text-xs text-[#F0F4FF]/60 leading-relaxed mb-6">
                  Paste your written host script or upload event PDFs. LimeLight processes text immediately client-side for maximum speaker data privacy.
                </p>
              </div>
              
              {/* Real Interactive Paste Box in step 1 */}
              <div className="bg-[#050714] rounded-lg p-3 border border-white/10">
                <textarea
                  value={sandboxScript}
                  onChange={(e) => setSandboxScript(e.target.value)}
                  placeholder="Paste host copy here..."
                  className="w-full h-24 bg-transparent outline-none text-[11px] font-mono text-white/70 placeholder-white/25 resize-none"
                />
                <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                  <button
                    onClick={() => {
                      setSandboxScript(PRESET_SCRIPTS[0].originalText);
                      showToast("Loaded Charity Gala Template");
                    }}
                    className="text-[9px] font-mono text-[#C9A84C] hover:underline"
                  >
                    Load Template
                  </button>
                  <button
                    onClick={parseCustomScript}
                    className="px-2.5 py-1 rounded bg-[#4F46E5]/20 hover:bg-[#4F46E5]/40 text-xs font-mono font-bold text-white border border-[#4F46E5]/40 transition-all"
                  >
                    Parse Script
                  </button>
                </div>
              </div>
            </div>
          </RevealCard>

          {/* Step 2 */}
          <RevealCard direction="up" delay={200}>
            <div className="h-full p-8 rounded-2xl bg-[#0D1233]/80 border border-white/5 hover:border-[#4F46E5]/20 transition-all flex flex-col justify-between relative">
              <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-[#4F46E5] text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-[#4F46E5]/30">
                2
              </div>
              <div>
                <div className="text-[10px] font-mono text-[#C9A84C] uppercase tracking-wider mb-2">Structure Sync</div>
                <h3 className="text-xl font-bold mb-3">
                  Smart Parsing & Segments
                </h3>
                <p className="text-xs text-[#F0F4FF]/60 leading-relaxed mb-6">
                  LimeLight breaks your text blocks into distinct timed stages. Squeeze or expand blocks as speakers arrive early or late, recalculating total countdown.
                </p>
              </div>

              {/* Simulated Live Parser Tree */}
              <div className="bg-[#050714] rounded-lg p-3 border border-white/10 h-36 overflow-y-auto space-y-1.5 scrollbar-none">
                <div className="text-[9px] font-mono text-white/30 mb-2 flex justify-between">
                  <span>PARSED TIMELINE</span>
                  <span className="text-emerald-400 font-bold">READY</span>
                </div>
                
                {(sandboxSegments.length > 0 ? sandboxSegments : activePreset.segments).map((seg, i) => (
                  <div key={i} className="flex justify-between items-center p-1.5 rounded bg-white/[0.02] border border-white/5 text-[10px]">
                    <span className="font-mono text-white/80 truncate max-w-[130px]">{seg.name}</span>
                    <span className="font-mono text-[#C9A84C] font-bold">~{Math.round(seg.duration / 60)}m</span>
                  </div>
                ))}
              </div>
            </div>
          </RevealCard>

          {/* Step 3 */}
          <RevealCard direction="right" delay={300}>
            <div className="h-full p-8 rounded-2xl bg-[#0D1233]/80 border border-white/5 hover:border-[#4F46E5]/20 transition-all flex flex-col justify-between relative">
              <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-[#4F46E5] text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-[#4F46E5]/30">
                3
              </div>
              <div>
                <div className="text-[10px] font-mono text-[#C9A84C] uppercase tracking-wider mb-2">Stage Deploy</div>
                <h3 className="text-xl font-bold mb-3">
                  Own the Audience Live
                </h3>
                <p className="text-xs text-[#F0F4FF]/60 leading-relaxed mb-6">
                  Launch Stage Mode to enter a clean, distraction-free confidence teleprompter workspace with responsive timing margins and live AI co-pilot tools.
                </p>
              </div>

              {/* Sandbox Direct Button inside step 3 */}
              <div className="bg-[#12183D] rounded-lg p-4 border border-[#4F46E5]/30 flex flex-col gap-2 items-center text-center">
                <div className="text-xs font-mono font-bold text-white">READY TO PRESENT?</div>
                <button
                  onClick={() => setShowLiveWorkspace(true)}
                  className="w-full px-4 py-2 bg-gradient-to-r from-[#4F46E5] to-[#C9A84C] hover:from-[#C9A84C] hover:to-[#4F46E5] text-white font-mono text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-all transform active:scale-95 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 text-white" />
                  Launch Live Emcee Studio 🎙️
                </button>
              </div>
            </div>
          </RevealCard>

        </div>
      </section>

      {/* FULL-SCREEN OR DETAILED SANDBOX WORKSPACE MODE */}
      <section id="sandbox" className="py-24 bg-[#050714] border-t border-white/5 relative">
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4F46E5]/10 border border-[#4F46E5]/30 text-[#4F46E5] text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-4">
              PODIUM SANDBOX
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight mb-4">
              Stage Teleprompter Sandbox
            </h2>
            <p className="text-[#F0F4FF]/60 text-base md:text-lg max-w-xl mx-auto">
              Write or customize your actual event script below, then click "Launch Stage Mode" to see a full stage-ready confidence monitor in action.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#0D1233]/50 border border-white/5 rounded-2xl p-6 md:p-8">
            
            {/* Sandbox input controls (Left) */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">Configure Prompter Set:</span>
                </div>
                
                {/* Custom Label input */}
                <div>
                  <label className="block text-[10px] font-mono text-[#F0F4FF]/40 uppercase mb-1.5">Presenter Name</label>
                  <input 
                    type="text" 
                    defaultValue={ "Emcee Master of Ceremonies" }
                    placeholder="Enter your name" 
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white outline-none focus:border-[#4F46E5]/60"
                  />
                </div>

                {/* Speed adjustment */}
                <div>
                  <div className="flex justify-between text-[10px] font-mono text-[#F0F4FF]/40 uppercase mb-1.5">
                    <span>Speech Rate (WPM)</span>
                    <span className="text-[#C9A84C]">{sandboxSpeed} WPM</span>
                  </div>
                  <input 
                    type="range" 
                    min="100" 
                    max="220" 
                    value={sandboxSpeed} 
                    onChange={(e) => setSandboxSpeed(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#4F46E5]" 
                  />
                </div>

                {/* Font Size Selector */}
                <div>
                  <div className="flex justify-between text-[10px] font-mono text-[#F0F4FF]/40 uppercase mb-1.5">
                    <span>Teleprompter Font Size</span>
                    <span className="text-[#C9A84C]">{sandboxFontSize}px</span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setSandboxFontSize(prev => Math.max(20, prev - 4))}
                      className="flex-1 py-1.5 bg-black/40 border border-white/10 rounded hover:border-white/25 text-xs text-white font-mono"
                    >
                      A- (Smaller)
                    </button>
                    <button 
                      onClick={() => setSandboxFontSize(prev => Math.min(64, prev + 4))}
                      className="flex-1 py-1.5 bg-black/40 border border-white/10 rounded hover:border-white/25 text-xs text-white font-mono"
                    >
                      A+ (Larger)
                    </button>
                  </div>
                </div>

                {/* Tone settings */}
                <div className="pt-4 border-t border-white/5">
                  <div className="block text-[10px] font-mono text-[#F0F4FF]/40 uppercase mb-2">Stage Display Guidelines:</div>
                  <div className="space-y-2 text-[11px] text-[#F0F4FF]/50 font-mono">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      <span>Golden color highlight signifies current word</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      <span>Pace monitor auto-evaluates voice feedback</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/5">
                <button
                  onClick={launchSandbox}
                  className="w-full py-4 bg-[#4F46E5] hover:bg-[#6366F1] text-white font-mono font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg shadow-[#4F46E5]/20 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                  <Play className="w-4 h-4 text-[#C9A84C]" />
                  Launch Stage Mode
                </button>
              </div>
            </div>

            {/* Sandbox Script Edit Window (Right) */}
            <div className="lg:col-span-8 flex flex-col justify-between bg-black/30 border border-white/10 rounded-xl p-4 md:p-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-mono text-white/40 uppercase">Interactive Editor Console</span>
                <span className="text-[10px] text-[#C9A84C] font-mono">Custom text will automatically map to segments</span>
              </div>
              
              <textarea
                value={sandboxScript}
                onChange={(e) => {
                  setSandboxScript(e.target.value);
                  setSandboxSegments([]); // reset to force re-parse
                }}
                className="w-full h-80 bg-black/20 border border-white/5 rounded-lg p-4 text-sm font-mono text-[#F0F4FF]/90 placeholder-[#F0F4FF]/25 focus:outline-none focus:border-[#4F46E5]/40 leading-relaxed resize-none"
                placeholder="Paste or write your full stage speech script here. Separate main parts by pressing double Enter to automatically divide into segment milestones..."
              />

              <div className="mt-4 flex flex-wrap justify-between items-center gap-4 text-xs">
                <span className="text-[#F0F4FF]/40 font-mono">
                  Word Count: {sandboxScript.split(/\s+/).filter(Boolean).length} words
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSandboxScript(PRESET_SCRIPTS[0].originalText);
                      setSandboxSegments([]);
                      showToast("Loaded Charity Gala Script Preset");
                    }}
                    className="px-3 py-1.5 rounded bg-white/5 border border-white/10 text-[#F0F4FF]/70 hover:text-white transition-all font-mono"
                  >
                    Load Gala Script
                  </button>
                  <button
                    onClick={() => {
                      setSandboxScript(PRESET_SCRIPTS[1].originalText);
                      setSandboxSegments([]);
                      showToast("Loaded Startup Pitch Script Preset");
                    }}
                    className="px-3 py-1.5 rounded bg-white/5 border border-white/10 text-[#F0F4FF]/70 hover:text-white transition-all font-mono"
                  >
                    Load Tech Demo
                  </button>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* FULLSTAGE MONITOR INTERFACE (ACTIVE MODAL MODE) */}
      {isSandboxMode && (
        <div className="fixed inset-0 bg-[#050714] z-50 overflow-y-auto flex flex-col justify-between selection:bg-[#C9A84C] selection:text-[#0B0F2A]">
          
          {/* Top Stage HUD */}
          <div className="bg-[#0D1233] px-6 py-4 border-b border-white/10 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span className="px-2 py-0.5 bg-red-600 text-white rounded text-[9px] font-mono font-bold tracking-widest uppercase animate-pulse">
                STAGE_LIVE
              </span>
              <div className="h-4 w-[1px] bg-white/20"></div>
              <div className="text-xs font-mono text-[#F0F4FF]/60 flex items-center gap-2">
                <Mic className="w-3.5 h-3.5 text-emerald-400" />
                <span>ACTIVE SPEAKER: Emcee Master of Ceremonies</span>
              </div>
            </div>

            {/* Timers */}
            <div className="flex items-center gap-6 font-mono text-sm">
              <div className="text-left">
                <div className="text-[8px] uppercase tracking-wider text-white/30">ELAPSED TIMER</div>
                <div className="text-[#F0F4FF] font-bold">
                  {Math.floor(sandboxElapsedTime / 60).toString().padStart(2, '0')}:
                  {(sandboxElapsedTime % 60).toString().padStart(2, '0')}
                </div>
              </div>
              <div className="h-6 w-[1px] bg-white/15"></div>
              <div className="text-left">
                <div className="text-[8px] uppercase tracking-wider text-white/30">PACING VELOCITY</div>
                <div className="text-emerald-400 font-bold flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" /> 135 WPM
                </div>
              </div>
            </div>

            {/* Exit/Controls */}
            <div className="flex items-center gap-3">
              <button 
                onClick={exitSandboxMode}
                className="px-4 py-2 bg-red-600/10 border border-red-500/20 hover:bg-red-600/20 text-red-400 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all"
              >
                <X className="w-4 h-4" /> EXIT STAGE MODE
              </button>
            </div>
          </div>

          {/* Main Stage Podium Canvas */}
          <div className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-7xl mx-auto w-full items-stretch">
            
            {/* Left Column: Huge Pro-High contrast display */}
            <div className="lg:col-span-9 bg-[#07091B] border border-white/10 rounded-2xl p-8 flex flex-col justify-between relative shadow-inner overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#07091B] to-transparent pointer-events-none z-10" />
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#07091B] to-transparent pointer-events-none z-10" />
              
              {/* Highlight Focus Line Overlay */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-20 bg-[#4F46E5]/10 border-y border-[#4F46E5]/30 pointer-events-none" />

              <div className="flex justify-between text-[10px] font-mono text-white/40 mb-4 border-b border-white/5 pb-2">
                <span>STAGE MONITOR SCREEN - AUDIO SIGNAL UNLOCKED</span>
                <span>SPEED: {sandboxSpeed} WPM</span>
              </div>

              {/* Huge dynamic script flow */}
              <div className="my-auto py-8 text-center px-4 max-h-[50vh] overflow-y-auto scrollbar-none select-none">
                <p 
                  className="font-serif leading-loose tracking-wide transition-all text-center"
                  style={{ fontSize: `${sandboxFontSize}px` }}
                >
                  {sandboxScript.split(" ").map((word, i) => {
                    const isActive = i === sandboxWordOffset;
                    const isPassed = i < sandboxWordOffset;
                    
                    let cls = "text-white/20 transition-all duration-150";
                    if (isActive) {
                      cls = "text-[#C9A84C] font-bold scale-110 drop-shadow-[0_0_15px_rgba(201,168,76,0.8)] border-b-2 border-[#C9A84C]";
                    } else if (isPassed) {
                      cls = "text-[#F0F4FF]/50";
                    }
                    
                    return (
                      <span key={i} className={`inline-block mx-2 ${cls}`}>
                        {word}
                      </span>
                    );
                  })}
                </p>
              </div>

              {/* Inline Interactive Teleprompter controls */}
              <div className="mt-6 pt-4 border-t border-white/5 flex justify-between items-center gap-6">
                <div className="flex gap-2">
                  <button
                    onClick={() => setSandboxPlaying(!sandboxPlaying)}
                    className={`px-5 py-3 rounded-lg font-mono text-xs font-bold flex items-center gap-2 shadow transition-all ${
                      sandboxPlaying 
                        ? 'bg-[#C9A84C] text-[#050714] hover:bg-[#E5C158]' 
                        : 'bg-emerald-500 text-white hover:bg-emerald-600'
                    }`}
                  >
                    {sandboxPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {sandboxPlaying ? 'PAUSE MONITOR' : 'RESUME AUTO_SCROLL'}
                  </button>
                  <button
                    onClick={() => {
                      setSandboxWordOffset(0);
                      setSandboxElapsedTime(0);
                      showToast("Reset stage metrics.");
                    }}
                    className="p-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg transition-all"
                    title="Reset script word feed"
                  >
                    <RotateCcw className="w-4.5 h-4.5" />
                  </button>
                </div>

                <div className="flex-grow flex items-center gap-3">
                  <span className="text-[10px] font-mono text-white/40 uppercase">Adjust speed:</span>
                  <input 
                    type="range" 
                    min="100" 
                    max="220" 
                    value={sandboxSpeed} 
                    onChange={(e) => setSandboxSpeed(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#C9A84C]" 
                  />
                  <span className="text-xs font-mono font-bold text-[#C9A84C] whitespace-nowrap">{sandboxSpeed} WPM</span>
                </div>
              </div>
            </div>

            {/* Right Column: AI Live Incident Rescue HUD */}
            <div className="lg:col-span-3 flex flex-col justify-between gap-6">
              
              {/* Event Schedule Timeline */}
              <div className="bg-[#0D1233] border border-white/10 rounded-2xl p-5 flex-grow flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase text-white/40 mb-3 flex justify-between">
                    <span>Podium Schedule Tracker</span>
                    <span className="text-emerald-400">Live</span>
                  </div>
                  
                  <div className="space-y-2 max-h-[35vh] overflow-y-auto pr-1">
                    {(sandboxSegments.length > 0 ? sandboxSegments : activePreset.segments).map((seg, idx) => (
                      <div 
                        key={idx} 
                        className={`p-2.5 rounded border text-xs text-left ${
                          idx === activeSegmentIndex 
                            ? 'bg-[#4F46E5]/20 border-[#4F46E5] text-white' 
                            : 'bg-black/20 border-white/5 text-white/50'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold truncate max-w-[130px]">{seg.name}</span>
                          <span className="font-mono text-[9px] text-[#C9A84C]">{Math.floor(seg.duration / 60)}m</span>
                        </div>
                        <p className="text-[9px] text-white/40 line-clamp-1">{seg.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Interactive Incident Rescue Deck */}
                <div className="mt-4 pt-4 border-t border-white/10">
                  <div className="text-[10px] font-mono text-[#C9A84C] uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#C9A84C] animate-pulse" />
                    <span>LIME_AI Stage Rescue</span>
                  </div>
                  <p className="text-[10px] text-white/50 leading-relaxed mb-3">
                    Encountered an on-stage delay? Click an event filler card to automatically inject context-aware monologue into the live feed!
                  </p>
                  
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        const filler = AI_FILLERS.delayed[0].text;
                        setSandboxScript(`[AI RESCUE INJECTED] ${filler} [RESUMING ORIGINAL SCRIPT IN FIVE SECONDS...] ${sandboxScript}`);
                        setSandboxWordOffset(0);
                        showToast("Injected Speaker Delayed Filler");
                      }}
                      className="w-full p-2.5 rounded bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-amber-400 font-mono text-[10px] text-left transition-all flex justify-between items-center"
                    >
                      <span>⏱️ Delay: Sponsor Focus</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    
                    <button
                      onClick={() => {
                        const filler = AI_FILLERS.tech[1].text;
                        setSandboxScript(`[AI RESCUE INJECTED] ${filler} [RESUMING ORIGINAL SCRIPT IN FIVE SECONDS...] ${sandboxScript}`);
                        setSandboxWordOffset(0);
                        showToast("Injected Audio Mic Trivia Filler");
                      }}
                      className="w-full p-2.5 rounded bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 text-blue-400 font-mono text-[10px] text-left transition-all flex justify-between items-center"
                    >
                      <span>🎙️ Mic Glitch Trivia</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Display coaching advice */}
              <div className="bg-[#12183D] border border-white/10 rounded-2xl p-4 text-center">
                <div className="text-[9px] font-mono text-white/40 uppercase mb-1">PROMPTER STATUS</div>
                <div className="text-xs text-emerald-400 font-mono font-bold flex items-center justify-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 animate-pulse" /> LIME_LINK SECURED
                </div>
              </div>

            </div>

          </div>

          {/* Minimal footer */}
          <div className="bg-[#050714] py-3 text-center text-[10px] font-mono text-white/30 border-t border-white/5">
            LIME_STAGE CONFIDENCE MONITOR - PRESS ESCAPE OR CLICK EXIT STAGE MODE TO DEEP-PREVIEW MAIN LANDING PAGE
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-[#050714] border-t border-white/5 py-12 px-6 md:px-12 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-gradient-to-br from-[#4F46E5] to-[#C9A84C] flex items-center justify-center font-bold text-xs text-white">
              L
            </div>
            <span className="text-sm font-bold tracking-tight text-white">
              LimeLight <span className="text-xs">🎤</span>
            </span>
          </div>
          <p className="text-xs text-[#F0F4FF]/30 font-mono">
            &copy; 2026 LimeLight Systems, Inc. Made for executive stage confidence.
          </p>
          <div className="flex gap-6 text-xs text-[#F0F4FF]/40 font-mono">
            <a href="#features" className="hover:text-white hover:underline transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white hover:underline transition-colors">How it Works</a>
            <a href="#sandbox" className="hover:text-white hover:underline transition-colors">Stage Sandbox</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
