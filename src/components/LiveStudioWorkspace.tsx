import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mic,
  MicOff,
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Sparkles,
  Check,
  ChevronRight,
  TrendingUp,
  X,
  FileText,
  Volume2,
  AlertCircle,
  Clock,
  ArrowRight,
  Minimize2,
  Maximize2,
  Trash2,
  Flame,
  Wifi,
  ChevronDown,
  Calendar,
  Settings,
  HelpCircle
} from "lucide-react";

// Types for our Workspace
interface Segment {
  id: string;
  name: string;
  duration: number; // in seconds
  text: string;
  originalText: string; // preserve original to support resetting
  options?: Array<{ label: string; title: string; text: string }>;
  selectedOptionLabel?: string; // 'Original', 'A', 'B', 'C'
}

interface LiveStudioWorkspaceProps {
  onClose: () => void;
  presetScripts: Array<{
    id: string;
    title: string;
    topic?: string;
    originalText: string;
    segments: Array<{ name: string; duration: number; text: string }>;
  }>;
}

export default function LiveStudioWorkspace({
  onClose,
  presetScripts
}: LiveStudioWorkspaceProps) {
  // Global / Event Settings
  const [eventTopic, setEventTopic] = useState<string>("Charity Gala & Auction");
  const [segments, setSegments] = useState<Segment[]>([]);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number>(0);
  const [prompterWordIndex, setPrompterWordIndex] = useState<number>(0);
  
  // Custom Notes
  const [quickNotes, setQuickNotes] = useState<string>(
    "• Direct sponsor logos on screen 4\n• Key guests at Table 12: Dr. Henderson & Mayor\n• Skip slide 6 if running late!"
  );
  const [showNotes, setShowNotes] = useState<boolean>(true);

  // Layout & Styling Control
  const [fontSize, setFontSize] = useState<number>(36);
  const [teleprompterTheme, setTeleprompterTheme] = useState<"classic" | "modern" | "night">("modern");

  // State Machine (FSM)
  const [stageState, setStageState] = useState<"READY" | "LIVE" | "PAUSED" | "RECOVERY" | "FINISHED">("READY");

  // Script AST Node Structures
  interface ASTNode {
    id: string;
    type: "Heading" | "Speaker" | "Sponsor" | "Pause" | "Optional" | "Text";
    content: string;
    durationEstimate: number;
    speakerName?: string;
  }
  const [astNodes, setAstNodes] = useState<ASTNode[]>([]);
  const [activeTab, setActiveTab] = useState<"timeline" | "ast" | "optimizer" | "incident">("timeline");

  // Timeline Optimizer
  const [overrunSeconds, setOverrunSeconds] = useState<number>(0);
  const [optimizerLog, setOptimizerLog] = useState<string[]>(["[System]: Optimizer Engine standby."]);
  const [originalSegmentsBackup, setOriginalSegmentsBackup] = useState<Segment[]>([]);

  // AI Incident Command Desk
  interface PlaybookStep {
    title: string;
    desc: string;
    status: "pending" | "executing" | "complete";
  }
  const [activeIncident, setActiveIncident] = useState<string | null>(null);
  const [playbookSteps, setPlaybookSteps] = useState<PlaybookStep[]>([]);
  const [incidentLog, setIncidentLog] = useState<string[]>([]);

  // Expanded Analytics
  const [fillerCount, setFillerCount] = useState<number>(0);
  const [hesitationCount, setHesitationCount] = useState<number>(0);

  const themeStyles = {
    classic: {
      wrapper: "bg-[#F3F4F6] text-[#111827] border-gray-300",
      header: "bg-white border-gray-200 text-gray-800",
      prompterBg: "bg-white border-gray-300 shadow-gray-200 text-black",
      wordActive: "text-blue-600 font-extrabold scale-110 border-b-4 border-blue-600 drop-shadow-[0_0_8px_rgba(37,99,235,0.4)] word-active",
      wordPassed: "text-black font-semibold",
      wordFuture: "text-black/30",
      cardBg: "bg-white border-gray-200 text-gray-800",
      inputBg: "bg-gray-50 border-gray-300 text-gray-800 focus:border-blue-600",
      footer: "bg-white border-gray-200 text-gray-500",
      textColorSub: "text-gray-400",
      textColorMain: "text-gray-600",
      divider: "bg-gray-300",
    },
    modern: {
      wrapper: "bg-[#050714] text-[#F0F4FF] border-white/5",
      header: "bg-[#0D1233] border-white/10 text-white",
      prompterBg: "bg-[#07091B] border-white/10 text-[#F0F4FF]",
      wordActive: "text-[#C9A84C] font-extrabold scale-115 drop-shadow-[0_0_15px_rgba(201,168,76,0.8)] border-b-4 border-[#C9A84C] word-active",
      wordPassed: "text-white/80 font-semibold",
      wordFuture: "text-white/25",
      cardBg: "bg-[#0D1233]/80 border-white/5 text-[#F0F4FF]",
      inputBg: "bg-black/40 border-white/10 text-[#F0F4FF]/90 focus:border-[#4F46E5]/40",
      footer: "bg-[#050714] border-white/5 text-white/30",
      textColorSub: "text-white/40",
      textColorMain: "text-[#F0F4FF]/70",
      divider: "bg-white/15",
    },
    night: {
      wrapper: "bg-black text-amber-500 border-amber-900/30",
      header: "bg-[#0A0500] border-amber-950 text-amber-500",
      prompterBg: "bg-black border-amber-950 text-amber-500",
      wordActive: "text-orange-500 font-extrabold scale-115 drop-shadow-[0_0_15px_rgba(249,115,22,0.8)] border-b-4 border-orange-500 word-active",
      wordPassed: "text-amber-500/90 font-medium",
      wordFuture: "text-amber-950",
      cardBg: "bg-black border-amber-950 text-amber-500",
      inputBg: "bg-[#110B00] border-amber-950 text-amber-500 focus:border-orange-500",
      footer: "bg-black border-amber-950 text-amber-500/40",
      textColorSub: "text-amber-500/40",
      textColorMain: "text-amber-500/70",
      divider: "bg-amber-900/30",
    }
  };

  // Manual Override & Voice Signal states
  const [scrollingMode, setScrollingMode] = useState<"voice" | "manual">("voice");
  const [signalBars, setSignalBars] = useState<number[]>([15, 25, 20, 35, 15, 20, 10]);

  // Calibration states
  const [isCalibrated, setIsCalibrated] = useState<boolean>(false);
  const [calibMicListening, setCalibMicListening] = useState<boolean>(false);
  const [calibStatus, setCalibStatus] = useState<"idle" | "listening" | "success" | "failed">("idle");
  const [calibRecInstance, setCalibRecInstance] = useState<any>(null);
  const [calibInputText, setCalibInputText] = useState<string>("");

  // Voice Scroll & Speech States (Web Speech API)
  const [isMicActive, setIsMicActive] = useState<boolean>(false);
  const [transcriptText, setTranscriptText] = useState<string>("");
  const [paceAdvice, setPaceAdvice] = useState<string>("Speak to initiate pacing...");
  const [currentWPM, setCurrentWPM] = useState<number>(0);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);
  const [wordsSpokenCount, setWordsSpokenCount] = useState<number>(0);

  // Vocal incidents state for Post-Rehearsal Summary
  const [vocalIncidents, setVocalIncidents] = useState<Array<{
    time: string;
    pace: "Too Fast" | "Too Slow";
    wpm: number;
    segmentName: string;
  }>>([]);

  // Dynamic voice signal visualization effect
  useEffect(() => {
    let timer: any;
    if (isMicActive && scrollingMode === "voice") {
      timer = setInterval(() => {
        setSignalBars(
          Array.from({ length: 8 }, () => Math.floor(Math.random() * 20) + 4)
        );
      }, 120);
    } else {
      setSignalBars(Array.from({ length: 8 }, () => 3));
    }
    return () => clearInterval(timer);
  }, [isMicActive, scrollingMode]);

  // Time & Event States
  const [eventElapsed, setEventElapsed] = useState<number>(0);
  const [isEventPlaying, setIsEventPlaying] = useState<boolean>(false);

  // AI Operation States
  const [isAIOperating, setIsAIOperating] = useState<boolean>(false);
  const [injectionInput, setInjectionInput] = useState<string>("");
  const [expandTargetSec, setExpandTargetSec] = useState<number>(120);
  const [shrinkTargetSec, setShrinkTargetSec] = useState<number>(30);
  const [activeEditingSegId, setActiveEditingSegId] = useState<string | null>(null);

  // Rehearsal Statistics Modal
  const [isRehearsing, setIsRehearsing] = useState<boolean>(false);
  const [rehearsalStartTime, setRehearsalStartTime] = useState<number>(0);
  const [rehearsalDuration, setRehearsalDuration] = useState<number>(0);
  const [showScorecard, setShowScorecard] = useState<boolean>(false);
  const [rehearsalWPMHistory, setRehearsalWPMHistory] = useState<number[]>([]);
  const [pacingDistribution, setPacingDistribution] = useState<{ slow: number; perfect: number; fast: number }>({
    slow: 0,
    perfect: 0,
    fast: 0
  });

  // UI Toast State
  const [toasts, setToasts] = useState<Array<{ id: number; text: string }>>([]);
  const addToast = (text: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Drag & Drop / File upload
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // References
  const prompterContainerRef = useRef<HTMLDivElement>(null);
  const wordSpokenCountRef = useRef<number>(0);

  // Stable refs so speech recognition and auto-scroll timer callbacks
  // always see the latest values without recreating their instances on each render.
  const activeWordsRef = useRef<string[]>([]);
  const prompterWordIndexRef = useRef<number>(0);
  const isMicActiveRef = useRef<boolean>(false);
  const scrollingModeRef = useRef<string>("voice");
  const advanceSegmentRef = useRef<() => void>(() => {});


  // 1. Initialize Default Segments from first preset on load
  useEffect(() => {
    if (presetScripts && presetScripts.length > 0) {
      loadPreset(presetScripts[0].id);
    }
  }, [presetScripts]);

  // Compile segments into Abstract Syntax Tree Nodes
  const compileSegmentsToAST = (segmentsList: Segment[]): ASTNode[] => {
    const nodes: ASTNode[] = [];
    segmentsList.forEach((seg, sIdx) => {
      // Heading Node
      nodes.push({
        id: `ast-heading-${seg.id}`,
        type: "Heading",
        content: seg.name,
        durationEstimate: 5
      });

      // Split segment text into speaker, sponsor, pauses, optional, text lines
      const lines = seg.text.split("\n");
      lines.forEach((line, lIdx) => {
        const cleanLine = line.trim();
        if (!cleanLine) return;

        if (cleanLine.toLowerCase().includes("sponsor") || cleanLine.toLowerCase().includes("apex") || cleanLine.toLowerCase().includes("support")) {
          nodes.push({
            id: `ast-sponsor-${seg.id}-${lIdx}`,
            type: "Sponsor",
            content: cleanLine,
            durationEstimate: Math.round(seg.duration * 0.25)
          });
        } else if (cleanLine.startsWith("[") && cleanLine.includes("]")) {
          const bracketEnd = cleanLine.indexOf("]");
          const speaker = cleanLine.substring(1, bracketEnd);
          const content = cleanLine.substring(bracketEnd + 1).trim();
          nodes.push({
            id: `ast-speaker-${seg.id}-${lIdx}`,
            type: "Speaker",
            content: content || speaker,
            durationEstimate: Math.round(seg.duration * 0.5),
            speakerName: speaker
          });
        } else if (cleanLine.includes("...") || cleanLine.toLowerCase().includes("[pause]")) {
          nodes.push({
            id: `ast-pause-${seg.id}-${lIdx}`,
            type: "Pause",
            content: cleanLine,
            durationEstimate: 5
          });
        } else if (cleanLine.toLowerCase().includes("optional") || cleanLine.toLowerCase().includes("story")) {
          nodes.push({
            id: `ast-optional-${seg.id}-${lIdx}`,
            type: "Optional",
            content: cleanLine,
            durationEstimate: Math.round(seg.duration * 0.3)
          });
        } else {
          nodes.push({
            id: `ast-text-${seg.id}-${lIdx}`,
            type: "Text",
            content: cleanLine,
            durationEstimate: Math.round(seg.duration * 0.4)
          });
        }
      });
    });
    return nodes;
  };

  const loadPreset = (presetId: string) => {
    const preset = presetScripts.find((p) => p.id === presetId);
    if (preset) {
      const mapped = preset.segments.map((seg, idx) => ({
        id: `seg-${idx}-${Date.now()}`,
        name: seg.name,
        duration: seg.duration,
        text: seg.text,
        originalText: seg.text,
        selectedOptionLabel: "Original"
      }));
      setSegments(mapped);
      setOriginalSegmentsBackup(JSON.parse(JSON.stringify(mapped)));
      setEventTopic(preset.topic || preset.title);
      setActiveSegmentIndex(0);
      setPrompterWordIndex(0);
      setEventElapsed(0);
      setStageState("READY");
      setOverrunSeconds(0);
      setOptimizerLog(["[System]: Loaded script segments. Optimizer standby."]);
      setActiveIncident(null);
      setPlaybookSteps([]);
      addToast(`Loaded studio script: "${preset.title}"`);
    }
  };

  // Compile AST on segments update
  useEffect(() => {
    if (segments.length > 0) {
      setAstNodes(compileSegmentsToAST(segments));
    }
  }, [segments]);

  // Sync isEventPlaying with FSM State Machine
  useEffect(() => {
    if (isEventPlaying) {
      if (activeIncident) {
        setStageState("RECOVERY");
      } else {
        setStageState("LIVE");
      }
    } else {
      // Only pause if we were running
      if (stageState === "LIVE" || stageState === "RECOVERY") {
        setStageState("PAUSED");
      }
    }
  }, [isEventPlaying, activeIncident]);

  // 2. Main Event Timer
  useEffect(() => {
    let timer: any;
    if (isEventPlaying) {
      timer = setInterval(() => {
        setEventElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isEventPlaying]);

  // Calculated variables
  const totalDuration = segments.reduce((sum, s) => sum + s.duration, 0);
  const remainingDuration = Math.max(0, totalDuration - eventElapsed);
  const activeSegment = segments[activeSegmentIndex] || null;
  const activeWords = activeSegment ? activeSegment.text.split(/\s+/).filter(Boolean) : [];

  // Sync refs with latest render values so callbacks (speech rec, timers) always
  // read current state without needing to be recreated on every state change.
  activeWordsRef.current = activeWords;
  prompterWordIndexRef.current = prompterWordIndex;
  isMicActiveRef.current = isMicActive;
  scrollingModeRef.current = scrollingMode;


  // Scroll active word into viewport
  useEffect(() => {
    const activeEl = prompterContainerRef.current?.querySelector(".word-active");
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest"
      });
    }
  }, [prompterWordIndex, activeSegmentIndex]);

  // 3. Web Speech API (Voice Recognition Control)
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const fullTranscript = (finalTranscript + " " + interimTranscript).toLowerCase().trim();
      setTranscriptText(fullTranscript);

      // Use refs so we always read current values without recreating this callback
      const currentWords = activeWordsRef.current;
      const currentWordIndex = prompterWordIndexRef.current;

      if (currentWords.length > 0) {
        const spokenTokens = fullTranscript.split(/\s+/);
        const lookaheadRange = 12;
        let bestMatchIdx = currentWordIndex;

        for (let j = currentWordIndex; j < Math.min(currentWordIndex + lookaheadRange, currentWords.length); j++) {
          const prompterWordClean = currentWords[j].replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?\"']/g, "").toLowerCase();
          const searchWindow = spokenTokens.slice(-6);
          if (searchWindow.some(token => token.includes(prompterWordClean) || prompterWordClean.includes(token))) {
            bestMatchIdx = j;
          }
        }

        if (scrollingModeRef.current === "voice" && bestMatchIdx > currentWordIndex) {
          const wordsMatched = bestMatchIdx - currentWordIndex;
          setPrompterWordIndex(bestMatchIdx);
          setWordsSpokenCount((prev) => prev + wordsMatched);
          wordSpokenCountRef.current += wordsMatched;
        }
      }
    };

    rec.onerror = (e: any) => {
      console.warn("Speech recognition error:", e.error);
      if (e.error === "not-allowed") {
        addToast("Microphone permission denied.");
        setIsMicActive(false);
      }
    };

    rec.onend = () => {
      // Use ref so this always reflects the *current* mic state, not the stale closure value
      if (isMicActiveRef.current) {
        try {
          rec.start();
        } catch (e) {}
      }
    };

    setRecognitionInstance(rec);

    return () => {
      try {
        rec.abort();
      } catch (e) {}
    };
  // Only recreate the recognition instance when mic is toggled or segment changes (not on every word)
  }, [isMicActive, activeSegmentIndex]);

  // Start or Stop the voice service
  const toggleMicrophone = () => {
    if (!recognitionInstance) {
      addToast("Speech Recognition API is not supported in this browser (Use Chrome or Safari).");
      return;
    }

    if (isMicActive) {
      setIsMicActive(false);
      recognitionInstance.stop();
      addToast("Microphone deactivated. Standard manual scroll active.");
    } else {
      setIsMicActive(true);
      setTranscriptText("");
      try {
        recognitionInstance.start();
        addToast("Voice-Activated Scroll live! Teleprompter follows your words.");
      } catch (err) {
        console.error(err);
      }
    }
  };

  // 4. Real-time Vocal Pacing Coach Engine
  useEffect(() => {
    if (!isMicActive) return;

    // Periodically calculate Words Per Minute (WPM)
    const interval = setInterval(() => {
      const matchedCount = wordSpokenCountRef.current;
      wordSpokenCountRef.current = 0; // reset for next epoch

      // Speak epoch of 5 seconds
      const calculatedWPM = Math.round(matchedCount * 12); // Extrapolate to 1 minute

      if (calculatedWPM > 0) {
        setCurrentWPM(calculatedWPM);
        
        // Log history for Rehearsal dashboard
        if (isRehearsing) {
          setRehearsalWPMHistory((prev) => [...prev, calculatedWPM]);
          
          const minutes = Math.floor(eventElapsed / 60).toString().padStart(2, "0");
          const seconds = (eventElapsed % 60).toString().padStart(2, "0");
          const timestampStr = `${minutes}:${seconds}`;

          setPacingDistribution((prev) => {
            if (calculatedWPM < 115) {
              setVocalIncidents((prevIncidents) => [
                ...prevIncidents,
                {
                  time: timestampStr,
                  pace: "Too Slow",
                  wpm: calculatedWPM,
                  segmentName: activeSegment?.name || "Active Script Block"
                }
              ]);
              return { ...prev, slow: prev.slow + 1 };
            }
            if (calculatedWPM <= 145) {
              return { ...prev, perfect: prev.perfect + 1 };
            }
            setVocalIncidents((prevIncidents) => [
              ...prevIncidents,
              {
                time: timestampStr,
                pace: "Too Fast",
                wpm: calculatedWPM,
                segmentName: activeSegment?.name || "Active Script Block"
              }
            ]);
            return { ...prev, fast: prev.fast + 1 };
          });
        }

        // Pacing advice evaluation
        if (calculatedWPM < 110) {
          setPaceAdvice("Slow pace 🐢. Project louder and accelerate slightly!");
        } else if (calculatedWPM <= 145) {
          setPaceAdvice("Perfect cadence ✨! Excellent vocal flow.");
        } else if (calculatedWPM < 170) {
          setPaceAdvice("Slightly rushed ⚡. Take deep breaths and pause.");
        } else {
          setPaceAdvice("Speaking too fast! Slow down immediately to keep engagement.");
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isMicActive, isRehearsing]);

  // Keyboard navigation & Manual Scroll controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in notes, input box, or text area
      if (
        document.activeElement?.tagName === "TEXTAREA" ||
        document.activeElement?.tagName === "INPUT"
      ) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        setIsEventPlaying((prev) => !prev);
        addToast(isEventPlaying ? "Paused Presentation" : "Resumed Presentation");
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        // Advance Word
        if (activeWords.length > 0 && prompterWordIndex < activeWords.length - 1) {
          setPrompterWordIndex((prev) => prev + 1);
        } else {
          // Trigger next segment
          advanceSegment();
        }
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        // Rewind Word
        if (prompterWordIndex > 0) {
          setPrompterWordIndex((prev) => prev - 1);
        } else if (activeSegmentIndex > 0) {
          // Back to previous segment
          const prevIdx = activeSegmentIndex - 1;
          const prevWords = segments[prevIdx].text.split(/\s+/).filter(Boolean);
          setActiveSegmentIndex(prevIdx);
          setPrompterWordIndex(Math.max(0, prevWords.length - 1));
        }
      } else if (e.code === "ArrowDown") {
        e.preventDefault();
        advanceSegment();
      } else if (e.code === "ArrowUp") {
        e.preventDefault();
        if (activeSegmentIndex > 0) {
          setActiveSegmentIndex((p) => p - 1);
          setPrompterWordIndex(0);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeWords, prompterWordIndex, activeSegmentIndex, segments, isEventPlaying]);

  const advanceSegment = () => {
    if (activeSegmentIndex < segments.length - 1) {
      setActiveSegmentIndex((p) => p + 1);
      setPrompterWordIndex(0);
      addToast(`Moving to: "${segments[activeSegmentIndex + 1].name}"`);
    } else {
      addToast("Event segments complete!");
      setStageState("FINISHED");
      setIsEventPlaying(false);
      if (isRehearsing) {
        stopRehearsal();
      }
    }
  };

  // Keep ref in sync so the auto-scroll timer always calls the latest version of advanceSegment
  // (avoids stale closure when segments list is mutated by optimizer without activeSegmentIndex changing)
  advanceSegmentRef.current = advanceSegment;

  // Automatic Word-by-Word Scrolling when manual mode is played
  useEffect(() => {
    let timer: any;
    if (isEventPlaying && scrollingMode === "manual") {
      // 130 WPM standard -> WPM delay = 60000 / 130
      const delayMs = 60000 / 130;
      timer = setInterval(() => {
        setPrompterWordIndex((prev) => {
          if (activeWords.length > 0 && prev < activeWords.length - 1) {
            // Check for simulated fillers and hesitations
            if (Math.random() < 0.05) {
              setFillerCount(c => c + 1);
            }
            if (Math.random() < 0.03) {
              setHesitationCount(h => h + 1);
            }
            return prev + 1;
          } else {
            // Use ref to always call the latest advanceSegment (avoids stale closure)
            advanceSegmentRef.current();
            return 0;
          }
        });
      }, delayMs);
    }
    return () => clearInterval(timer);
  }, [isEventPlaying, scrollingMode, activeWords.length, activeSegmentIndex]);


  // Timeline Optimizer Compactor (Emergency Overrun Recovery)
  const handleSimulateOverrun = (sec: number) => {
    setOverrunSeconds(sec);
    if (sec === 0) {
      if (originalSegmentsBackup.length > 0) {
        setSegments(JSON.parse(JSON.stringify(originalSegmentsBackup)));
      }
      setOptimizerLog(["[System]: Timeline restored. Optimizer standby."]);
      addToast("Overrun simulation reset. Original schedule active.");
      return;
    }

    const logs: string[] = [];
    logs.push(`[${new Date().toLocaleTimeString()}] [Optimizer]: Stage overrun of +${sec}s detected.`);
    logs.push(`[Optimizer]: Budget overflow requires immediate schedule compression.`);

    let remainingToAbsorb = sec;

    const compressed = segments.map((seg, idx) => {
      // Past segments cannot be compressed
      if (idx < activeSegmentIndex) {
        return seg;
      }

      let maxCompression = 0;
      let blockType = "Standard Stage Section";

      if (seg.name.toLowerCase().includes("sponsor") || seg.name.toLowerCase().includes("gratitude")) {
        maxCompression = Math.round(seg.duration * 0.5); // Squeeze up to 50%
        blockType = "Sponsor Segment (High Squeeze Tolerance)";
      } else if (seg.name.toLowerCase().includes("agenda") || seg.name.toLowerCase().includes("milestone") || seg.name.toLowerCase().includes("welcome")) {
        maxCompression = Math.round(seg.duration * 0.3); // Squeeze up to 30%
        blockType = "Intro/Transition Segment";
      } else if (seg.name.toLowerCase().includes("award") || seg.name.toLowerCase().includes("pitch") || seg.name.toLowerCase().includes("key")) {
        maxCompression = 0; // Fixed critical block, cannot squeeze!
        blockType = "Fixed Critical Stage Block (Immutable)";
      } else {
        maxCompression = Math.round(seg.duration * 0.25); // Squeeze up to 25%
        blockType = "Standard Segment";
      }

      if (remainingToAbsorb > 0 && maxCompression > 0) {
        const squeezeAmount = Math.min(remainingToAbsorb, maxCompression);
        remainingToAbsorb -= squeezeAmount;
        logs.push(`[Optimizer]: Squeezed "${seg.name}" (${blockType}) by -${squeezeAmount}s.`);
        return {
          ...seg,
          duration: Math.max(15, seg.duration - squeezeAmount)
        };
      }

      return seg;
    });

    if (remainingToAbsorb > 0) {
      logs.push(`[Optimizer] [CRITICAL]: Unable to absorb overrun with compression alone!`);
      logs.push(`[Optimizer] [Action]: Skipping non-critical optional sections to save remaining ${remainingToAbsorb}s...`);

      // Second pass: skip sponsors
      compressed.forEach((seg, idx) => {
        if (idx >= activeSegmentIndex && remainingToAbsorb > 0) {
          if (seg.name.toLowerCase().includes("sponsor") || seg.name.toLowerCase().includes("gratitude")) {
            logs.push(`[Optimizer]: Completely skipped details for Sponsor "${seg.name}" to reclaim -${seg.duration}s.`);
            remainingToAbsorb -= seg.duration;
            seg.duration = 10; // short 10s thank you
          }
        }
      });
    }

    if (remainingToAbsorb <= 0) {
      logs.push(`[Optimizer] [SUCCESS]: Schedule stabilized successfully. Total overflow fully absorbed!`);
    } else {
      logs.push(`[Optimizer] [PARTIAL]: Compressed remaining slots. Residual overrun of +${remainingToAbsorb}s.`);
    }

    setSegments(compressed);
    setOptimizerLog(logs);
    setStageState("RECOVERY");
    addToast(`Optimizer applied Emergency Squeeze of -${sec - Math.max(0, remainingToAbsorb)}s!`);
  };

  // AI Incident Command & Decision Matrix Playbook
  const handleTriggerIncident = (incidentType: string) => {
    setActiveIncident(incidentType);
    setStageState("RECOVERY");
    const logs: string[] = [];
    let steps: PlaybookStep[] = [];

    logs.push(`[${new Date().toLocaleTimeString()}] [Incident]: Triggered Stage Emergency "${incidentType}".`);
    logs.push(`[Incident]: Running Multi-Branch Decision Matrix...`);

    if (incidentType === "DELAYED") {
      logs.push(`[Decision Matrix]: Evaluating current segment: "${activeSegment?.name || "None"}"`);
      logs.push(`[Decision Matrix]: Remaining schedule budget: ${totalDuration - eventElapsed}s.`);
      logs.push(`[Decision Matrix]: Action: Recommend fallback filler insert + Sponsor Spot overlay.`);
      
      steps = [
        { title: "Mute Current Script", desc: "Interrupt the active presentation feed to safeguard standard timeline flow.", status: "complete" },
        { title: "Deploy AI Filler Carousel", desc: "Automatically generate a 3-choice contextual audience filler block.", status: "complete" },
        { title: "Engage Timeline Solver", desc: "Compress subsequent segments by 25% to accommodate late speaker arrival.", status: "pending" },
        { title: "Trigger Multi-Display Overlay", desc: "Push sponsor slide logo to Stage Display to draw audience visual attention.", status: "pending" }
      ];
    } else if (incidentType === "MIC_FAIL") {
      logs.push(`[Decision Matrix]: Technical fault: Mic voice signal lost.`);
      logs.push(`[Decision Matrix]: Action: Switch immediately to Manual Clicker override, flash confidence screen indicator.`);

      steps = [
        { title: "Override Scroll Engine", desc: "Switch prompter control immediately from Voice Sync to Manual Clicker.", status: "complete" },
        { title: "HUD Alert Trigger", desc: "Flash a visible warning border on Stage Confidence Monitor.", status: "complete" },
        { title: "Push Background Music", desc: "Notify technical booth to boost standby background instrumental audio.", status: "pending" }
      ];
    } else if (incidentType === "DISTRACT") {
      logs.push(`[Decision Matrix]: Crowd distraction event detected.`);
      logs.push(`[Decision Matrix]: Action: Inject interactive poll placeholder, pause elapsed timer.`);

      steps = [
        { title: "Pause Presentation Timer", desc: "Hold segment elapsed timeline at current tick.", status: "complete" },
        { title: "Compile Interactive Poll", desc: "Formulate quick audience hands-show trivia query regarding charity benchmarks.", status: "complete" },
        { title: "Queue Recovery Recalibration", desc: "Wait for crowd focus recovery to safely trigger resume scroll.", status: "pending" }
      ];
    }

    setIncidentLog(logs);
    setPlaybookSteps(steps);
    addToast(`AI Stage Rescue Playbook loaded for: ${incidentType}!`);
  };

  const handleExecutePlaybook = () => {
    if (playbookSteps.length === 0) return;
    
    // Simulate executing pending steps
    setPlaybookSteps(prev => prev.map(step => ({ ...step, status: "complete" })));
    setIncidentLog(prev => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] [Rescue]: Deploying recovery protocol across all multi-display channels.`,
      `[Rescue]: Successfully stabilized active stage presence. Timeline locked.`
    ]);

    // Apply actual changes to segments: weave filler into current segment
    if (activeSegment) {
      let fillerContent = "Ladies and gentlemen, we are experiencing a micro stage delay. While our AV experts calibrate the display grid, let's take a quick poll of the room: how many of you joined us from outside the state? Let's see some hands!";
      setSegments(prev => prev.map((seg, idx) => {
        if (idx === activeSegmentIndex) {
          return {
            ...seg,
            text: `[STABILIZER FILLER ACTIVE] ${fillerContent} [RESUMING SCRIPT SHORTLY] \n\n ${seg.text}`
          };
        }
        return seg;
      }));
    }

    setPrompterWordIndex(0);
    addToast("Rescue Protocol fully deployed! Active script updated.");
  };

  const handleResetIncident = () => {
    setActiveIncident(null);
    setPlaybookSteps([]);
    setIncidentLog([]);
    setStageState("LIVE");
    if (originalSegmentsBackup.length > 0) {
      setSegments(JSON.parse(JSON.stringify(originalSegmentsBackup)));
    }
    addToast("Stage cleared. Resumed standard live timeline.");
  };

  // 5. Expand Segment Time via Server-Side API Call
  const handleExpandSegment = async (segId: string, currentSeconds: number) => {
    const seg = segments.find((s) => s.id === segId);
    if (!seg) return;

    setIsAIOperating(true);
    addToast("Generating 3 AI expanded script scripts (retaining original lines)...");

    try {
      const response = await fetch("/api/ai/expand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: seg.originalText,
          currentDuration: currentSeconds,
          targetDuration: expandTargetSec,
          context: eventTopic
        })
      });

      if (!response.ok) {
        throw new Error("Expansion request failed.");
      }

      const data = await response.json();
      if (data.options) {
        setSegments((prev) =>
          prev.map((s) => {
            if (s.id === segId) {
              return {
                ...s,
                duration: expandTargetSec,
                options: data.options,
                selectedOptionLabel: "A", // select option A by default
                text: data.options.find((o: any) => o.label === "A")?.text || s.text
              };
            }
            return s;
          })
        );
        addToast("Success! Multi-script switcher populated with Options A, B, and C.");
      }
    } catch (err: any) {
      console.error(err);
      addToast("Error generating expansion: " + err.message);
    } finally {
      setIsAIOperating(false);
      setActiveEditingSegId(null);
    }
  };

  // 6. Shrink Segment Time via Server-Side API Call
  const handleShrinkSegment = async (segId: string) => {
    const seg = segments.find((s) => s.id === segId);
    if (!seg) return;

    setIsAIOperating(true);
    addToast("Generating shortened script options...");

    try {
      const response = await fetch("/api/ai/shrink", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: seg.originalText,
          targetDuration: shrinkTargetSec,
          context: eventTopic
        })
      });

      if (!response.ok) {
        throw new Error("Shortening request failed.");
      }

      const data = await response.json();
      if (data.options) {
        setSegments((prev) =>
          prev.map((s) => {
            if (s.id === segId) {
              return {
                ...s,
                duration: shrinkTargetSec,
                options: data.options,
                selectedOptionLabel: "A",
                text: data.options.find((o: any) => o.label === "A")?.text || s.text
              };
            }
            return s;
          })
        );
        addToast("Success! Shortened multi-script options are now ready.");
      }
    } catch (err: any) {
      console.error(err);
      addToast("Error generating shortening options: " + err.message);
    } finally {
      setIsAIOperating(false);
      setActiveEditingSegId(null);
    }
  };

  // 7. Select Multi-Script Suggestion Option (A, B, C, Original)
  const selectSegmentOption = (segId: string, optionLabel: string) => {
    setSegments((prev) =>
      prev.map((s) => {
        if (s.id === segId) {
          let updatedText = s.originalText;
          if (optionLabel !== "Original" && s.options) {
            const opt = s.options.find((o) => o.label === optionLabel);
            if (opt) updatedText = opt.text;
          }
          return {
            ...s,
            selectedOptionLabel: optionLabel,
            text: updatedText
          };
        }
        return s;
      })
    );
    addToast(`Segment active script updated to: Option ${optionLabel}`);
    setPrompterWordIndex(0);
  };

  // 8. AI Line Injection (Weaves a sudden announcement into the active text)
  const handleLineInjection = async () => {
    if (!injectionInput.trim()) {
      addToast("Please write an instruction or announcement to inject.");
      return;
    }
    if (!activeSegment) return;

    setIsAIOperating(true);
    addToast("Weaving announcement into the current script...");

    try {
      const response = await fetch("/api/ai/inject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: activeSegment.text,
          instruction: injectionInput,
          context: eventTopic
        })
      });

      if (!response.ok) {
        throw new Error("Injection failed.");
      }

      const data = await response.json();
      if (data.text) {
        setSegments((prev) =>
          prev.map((s, idx) => {
            if (idx === activeSegmentIndex) {
              return { ...s, text: data.text };
            }
            return s;
          })
        );
        setPrompterWordIndex(0);
        setInjectionInput("");
        addToast("Injected! Your script now includes the announcement woven in smoothly.");
      }
    } catch (err: any) {
      console.error(err);
      addToast("Error weaving script line: " + err.message);
    } finally {
      setIsAIOperating(false);
    }
  };

  // 9. Rehearsal Mode Toggle (Start & Stop Practice Run)
  const startRehearsal = () => {
    setIsRehearsing(true);
    setRehearsalStartTime(Date.now());
    setRehearsalWPMHistory([]);
    setPacingDistribution({ slow: 0, perfect: 0, fast: 0 });
    setVocalIncidents([]);
    setWordsSpokenCount(0);
    wordSpokenCountRef.current = 0;
    setIsEventPlaying(true);
    setIsMicActive(true);
    addToast("Practice mode initiated! Speak to populate your rehearsal report card.");
  };

  const stopRehearsal = () => {
    setIsRehearsing(false);
    setIsEventPlaying(false);
    setIsMicActive(false);

    const elapsedMs = Date.now() - rehearsalStartTime;
    const elapsedSeconds = Math.round(elapsedMs / 1000);
    setRehearsalDuration(elapsedSeconds);
    setShowScorecard(true);
    addToast("Practice ended! Rehearsal metrics score compiled successfully.");
  };

  // 10. File Drag-and-Drop / Upload Parsing helper
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = () => {
    setIsDraggingFile(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processUploadedFile(files[0]);
    }
  };

  const processUploadedFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result;
      if (text && typeof text === "string") {
        addToast(`Successfully loaded file: ${file.name}. Let's parse it!`);
        handleAIParseText(text);
      }
    };
    reader.readAsText(file);
  };

  const handleAIParseText = async (rawText: string) => {
    setIsAIOperating(true);
    addToast("Parsing script into timeline segment blocks using Gemini AI...");

    try {
      const response = await fetch("/api/ai/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawText })
      });

      if (!response.ok) {
        throw new Error("Parsing script failed.");
      }

      const data = await response.json();
      if (data.segments && data.segments.length > 0) {
        const mapped = data.segments.map((s: any, idx: number) => ({
          id: `seg-parsed-${idx}-${Date.now()}`,
          name: s.name || `Segment ${idx + 1}`,
          duration: s.duration || 60,
          text: s.text,
          originalText: s.text,
          selectedOptionLabel: "Original"
        }));
        setSegments(mapped);
        setActiveSegmentIndex(0);
        setPrompterWordIndex(0);
        addToast(`Success! Script parsed into ${mapped.length} distinct stage blocks.`);
      }
    } catch (err: any) {
      console.error(err);
      addToast("Failed parsing text: " + err.message);
    } finally {
      setIsAIOperating(false);
    }
  };

  if (!isCalibrated) {
    return (
      <div className="fixed inset-0 z-50 bg-[#050714] text-[#F0F4FF] overflow-y-auto flex flex-col items-center justify-center p-6 select-none">
        <div className="w-full max-w-2xl bg-[#0D1233] border border-white/10 rounded-2xl p-8 shadow-2xl relative">
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 hover:bg-white/5 rounded-full text-white/50 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center mb-6">
            <span className="px-2.5 py-0.5 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase font-semibold">
              STUDIO COMPANION
            </span>
            <h2 className="text-2xl font-serif font-bold text-white mt-3 mb-1">
              🎙️ Microphone Calibration Check
            </h2>
            <p className="text-xs font-mono text-[#F0F4FF]/50 max-w-md mx-auto">
              Ensure Web Speech API and mic detection are aligned before launching the Stage Mode console.
            </p>
          </div>

          {/* Guidelines block */}
          <div className="bg-black/20 border border-white/5 rounded-xl p-4.5 mb-6 space-y-3 font-mono text-xs">
            <div className="flex gap-2.5">
              <span className="text-emerald-400 font-bold">01.</span>
              <p className="text-white/70">
                Click <span className="text-indigo-400 font-bold">Start Listener Test</span> to initiate browser mic permission requests.
              </p>
            </div>
            <div className="flex gap-2.5">
              <span className="text-emerald-400 font-bold">02.</span>
              <div className="space-y-1">
                <p className="text-white/70">Speak the following test script loudly and clearly:</p>
                <p className="bg-[#12183D] text-[#C9A84C] font-serif italic p-3 rounded-lg border border-[#4F46E5]/30 text-center text-sm font-semibold">
                  "Testing live stage audio signal level. Teleprompter scrolling check."
                </p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <span className="text-emerald-400 font-bold">03.</span>
              <p className="text-white/70">
                Our dynamic speech alignment engine will verify your signal quality immediately.
              </p>
            </div>
          </div>

          {/* Test area and signal level */}
          <div className="bg-[#12183D]/60 border border-[#4F46E5]/10 rounded-xl p-4 mb-6">
            <div className="flex justify-between items-center mb-2.5">
              <span className="text-[10px] font-mono text-white/40">TRANSCRIPTION RECORD</span>
              <span className={`text-[10px] font-mono flex items-center gap-1 ${
                calibStatus === "success" ? "text-emerald-400" : "text-white/30"
              }`}>
                {calibStatus === "listening" && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />}
                {calibStatus === "success" ? "SIGNAL VERIFIED ✓" : calibStatus === "listening" ? "LISTENING..." : "STANDBY"}
              </span>
            </div>

            <div className="bg-black/30 p-3.5 rounded-lg border border-white/5 text-center min-h-[50px] flex items-center justify-center">
              {calibInputText ? (
                <p className="text-xs font-serif text-[#C9A84C] italic font-semibold">"{calibInputText}"</p>
              ) : (
                <span className="text-xs text-white/20 italic">Awaiting speech signal...</span>
              )}
            </div>

            {/* Simulated Signal Strength bars for calibration */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[9px] font-mono text-white/30">MIC SIGNAL STRENGTH</span>
              <div className="flex items-end gap-1 h-3">
                {Array.from({ length: 12 }).map((_, idx) => {
                  let isLit = false;
                  if (calibStatus === "listening" && calibInputText) {
                    isLit = idx < Math.floor(Math.random() * 8) + 4;
                  } else if (calibStatus === "success") {
                    isLit = idx < 10;
                  }
                  return (
                    <div
                      key={idx}
                      className={`w-1.5 h-full rounded-sm transition-all ${
                        isLit
                          ? idx > 8
                            ? "bg-red-500"
                            : idx > 6
                            ? "bg-amber-400"
                            : "bg-emerald-400"
                          : "bg-white/5"
                      }`}
                      style={{ height: `${(idx + 1) * 8}%` }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3">
            <div className="flex gap-3">
              <button
                onClick={() => {
                  const SpeechRecognition =
                    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

                  if (!SpeechRecognition) {
                    addToast("Web Speech API is not supported in this browser.");
                    return;
                  }

                  if (calibRecInstance) {
                    try {
                      calibRecInstance.abort();
                    } catch (e) {}
                  }

                  const rec = new SpeechRecognition();
                  rec.continuous = true;
                  rec.interimResults = true;
                  rec.lang = "en-US";

                  rec.onstart = () => {
                    setCalibMicListening(true);
                    setCalibStatus("listening");
                    setCalibInputText("");
                    addToast("Microphone test listener active. Speak the test phrase now!");
                  };

                  rec.onresult = (event: any) => {
                    let transcript = "";
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                      transcript += event.results[i][0].transcript;
                    }
                    setCalibInputText(transcript);

                    // Check if they spoke anything at all to verify microphone detection
                    if (transcript.trim().split(/\s+/).length >= 2) {
                      setCalibStatus("success");
                    }
                  };

                  rec.onerror = (e: any) => {
                    console.error("Calibration voice error:", e);
                    setCalibStatus("failed");
                  };

                  rec.onend = () => {
                    setCalibMicListening(false);
                  };

                  rec.start();
                  setCalibRecInstance(rec);
                }}
                className={`flex-1 py-3 text-xs font-mono font-bold rounded-xl border flex items-center justify-center gap-2 transition-all ${
                  calibMicListening
                    ? "bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500/20"
                }`}
              >
                <Mic className="w-4 h-4" />
                {calibMicListening ? "LISTENING... (CLICK TO STOP)" : "START LISTENER TEST"}
              </button>

              <button
                disabled={calibStatus !== "success"}
                onClick={() => {
                  if (calibRecInstance) {
                    try {
                      calibRecInstance.abort();
                    } catch (e) {}
                  }
                  setIsCalibrated(true);
                  setScrollingMode("voice");
                  setIsMicActive(true);
                  addToast("Microphone calibrated! Voice Sync mode launched.");
                }}
                className={`flex-1 py-3 text-xs font-mono font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                  calibStatus === "success"
                    ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 cursor-pointer"
                    : "bg-white/5 text-white/20 border border-white/5 cursor-not-allowed"
                }`}
              >
                <Check className="w-4 h-4" />
                LAUNCH VOICE SYNC
              </button>
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => {
                  if (calibRecInstance) {
                    try {
                      calibRecInstance.abort();
                    } catch (e) {}
                  }
                  setIsCalibrated(true);
                  setScrollingMode("manual");
                  addToast("Microphone bypassed. Running in Manual Clicker mode.");
                }}
                className="text-xs font-mono text-[#C9A84C] hover:text-[#C9A84C]/85 underline cursor-pointer"
              >
                Bypass check & launch in Manual Clicker mode
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto flex flex-col justify-between select-none transition-colors duration-500 ${
        themeStyles[teleprompterTheme].wrapper
      }`}
    >
      {/* 1. Header / HUD Bar */}
      <div
        className={`px-6 py-4 flex justify-between items-center border-b transition-colors duration-300 ${
          themeStyles[teleprompterTheme].header
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 bg-red-600 text-white rounded text-[10px] font-mono font-bold tracking-widest uppercase animate-pulse">
            {isRehearsing ? "REHEARSAL_MODE" : "STAGE_LIVE"}
          </span>
          <div className={`h-4 w-[1px] ${themeStyles[teleprompterTheme].divider}`}></div>
          <div className="text-xs font-mono flex items-center gap-2">
            <Mic className={`w-3.5 h-3.5 ${isMicActive ? "text-emerald-500 animate-pulse" : "text-gray-400"}`} />
            <span className={themeStyles[teleprompterTheme].textColorMain}>
              ACTIVE EMCEE STUDIO • {eventTopic}
            </span>
          </div>
        </div>

        {/* Global Timers */}
        <div className="flex items-center gap-6 font-mono text-sm">
          <div className="text-left">
            <div className={`text-[8px] uppercase tracking-wider ${themeStyles[teleprompterTheme].textColorSub}`}>
              ELAPSED TIME
            </div>
            <div className="font-bold text-base">
              {Math.floor(eventElapsed / 60).toString().padStart(2, "0")}:
              {(eventElapsed % 60).toString().padStart(2, "0")}
            </div>
          </div>
          <div className={`h-6 w-[1px] ${themeStyles[teleprompterTheme].divider}`}></div>
          <div className="text-left">
            <div className={`text-[8px] uppercase tracking-wider ${themeStyles[teleprompterTheme].textColorSub}`}>
              TOTAL EVENT LENGTH
            </div>
            <div className="font-bold text-base text-[#C9A84C]">
              {Math.floor(totalDuration / 60)}m {totalDuration % 60}s
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (teleprompterTheme === "classic") setTeleprompterTheme("modern");
              else if (teleprompterTheme === "modern") setTeleprompterTheme("night");
              else setTeleprompterTheme("classic");
              addToast(`Theme switched!`);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all flex items-center gap-1.5 ${
              teleprompterTheme === "classic"
                ? "bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-700"
                : "bg-white/5 border-white/10 hover:bg-white/10 text-white"
            }`}
          >
            🎨 Style: <span className="uppercase text-[#C9A84C]">{teleprompterTheme}</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-red-600/15 border border-red-500/30 hover:bg-red-600/25 text-red-400 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all"
          >
            <X className="w-4 h-4" /> CLOSE WORKSPACE
          </button>
        </div>
      </div>

      {/* Completion Bar at top of Workspace */}
      <div className={`w-full h-1.5 transition-colors duration-300 ${teleprompterTheme === "classic" ? "bg-gray-200" : "bg-black/40"}`}>
        <div
          className="h-full bg-gradient-to-r from-[#4F46E5] to-[#C9A84C] transition-all duration-300"
          style={{
            width: `${
              segments.length > 0
                ? ((activeSegmentIndex +
                    (activeWords.length > 0 ? prompterWordIndex / activeWords.length : 0)) /
                    segments.length) *
                  100
                : 0
            }%`
          }}
        />
      </div>

      {/* 2. Main Studio Canvas Workspace */}
      <div className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-7xl mx-auto w-full items-stretch overflow-hidden">
        
        {/* Left Column: Script Timeline & Manager (Col Span 3) */}
        <div className="lg:col-span-3 flex flex-col justify-between gap-4 h-full overflow-y-auto pr-1">
          
          <div
            className={`rounded-2xl p-4 flex-grow flex flex-col justify-between border transition-all duration-300 ${
              themeStyles[teleprompterTheme].cardBg
            }`}
          >
            <div>
              {/* Tab Header for Left Sidebar */}
              <div className="flex border-b border-white/10 mb-4 text-[10px] font-mono uppercase font-bold gap-1">
                {(["timeline", "ast", "optimizer", "incident"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 pb-1.5 border-b-2 text-center transition-all cursor-pointer ${
                      activeTab === tab
                        ? "border-[#C9A84C] text-[#C9A84C]"
                        : "border-transparent text-white/40 hover:text-white"
                    }`}
                  >
                    {tab === "timeline" ? "⏱️ Timeln" : tab === "ast" ? "🌳 AST" : tab === "optimizer" ? "🎛️ Opt" : "🚨 Rescue"}
                  </button>
                ))}
              </div>

              {/* 1. TIMELINE TAB */}
              {activeTab === "timeline" && (
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#C9A84C]">
                      Event Segment Timeline
                    </span>
                    <span className="text-[10px] text-emerald-500 font-mono font-bold animate-pulse">ACTIVE</span>
                  </div>

                  {/* PDF & TXT File upload helper drag & drop */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`p-3 border-2 border-dashed rounded-lg text-center cursor-pointer mb-4 transition-all ${
                      isDraggingFile
                        ? "border-[#C9A84C] bg-[#C9A84C]/10"
                        : teleprompterTheme === "classic"
                        ? "border-gray-300 hover:border-[#4F46E5] text-gray-500 bg-gray-50"
                        : "border-white/10 hover:border-[#4F46E5]/40 text-white/50 bg-black/10"
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) processUploadedFile(file);
                      }}
                      accept=".txt,.md,.json,.pdf"
                      className="hidden"
                    />
                    <FileText className="w-5 h-5 mx-auto text-[#C9A84C] mb-1.5" />
                    <p className="text-[10px] font-mono">
                      Drop TXT / PDF / Markdown or <span className="text-[#4F46E5] font-bold">click here</span>
                    </p>
                    <p className="text-[8px] text-white/40 font-mono mt-1">
                      AI will parse headers into timeline blocks
                    </p>
                  </div>

                  {/* Segment timeline scroll block */}
                  <div className="space-y-2.5 max-h-[44vh] overflow-y-auto pr-1">
                    {segments.map((seg, idx) => {
                      const isActive = idx === activeSegmentIndex;
                      const isEditingThis = activeEditingSegId === seg.id;

                      return (
                        <div
                          key={seg.id}
                          onClick={() => {
                            setActiveSegmentIndex(idx);
                            setPrompterWordIndex(0);
                          }}
                          className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                            isActive
                              ? "bg-[#4F46E5]/10 border-[#C9A84C]/80 text-[#C9A84C]"
                              : teleprompterTheme === "classic"
                              ? "bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700"
                              : "bg-black/20 hover:bg-black/30 border-white/5 text-white/60"
                          }`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className="font-bold text-xs truncate max-w-[150px]">
                              {idx + 1}. {seg.name}
                            </span>
                            <span className="font-mono text-[10px] text-[#C9A84C] shrink-0 font-bold">
                              {Math.floor(seg.duration / 60)}m {seg.duration % 60}s
                            </span>
                          </div>
                          
                          <p className={`text-[10px] line-clamp-2 leading-normal mb-2 ${themeStyles[teleprompterTheme].textColorMain}`}>
                            {seg.text}
                          </p>

                          {/* Display current active block options if applicable */}
                          {seg.options && (
                            <div className="mt-2 pt-1.5 border-t border-white/5 flex items-center justify-between gap-1" onClick={(e) => e.stopPropagation()}>
                              <span className="text-[9px] font-mono text-white/40">Multi-Script Suggestion:</span>
                              <div className="flex gap-1">
                                {["Original", "A", "B", "C"].map((label) => (
                                  <button
                                    key={label}
                                    onClick={() => selectSegmentOption(seg.id, label)}
                                    className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold transition-all border ${
                                      seg.selectedOptionLabel === label
                                        ? "bg-[#C9A84C] text-[#050714] border-[#C9A84C]"
                                        : "bg-black/30 hover:bg-black/50 text-white/60 border-white/10"
                                    }`}
                                  >
                                    {label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Timeline Adjustment Tools Toggle */}
                          <div
                            className="flex justify-end gap-1.5 mt-2"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveEditingSegId(isEditingThis ? null : seg.id);
                            }}
                          >
                            <span className="text-[9px] font-mono text-white/30 hover:text-white underline">
                              {isEditingThis ? "Close Squeezer" : "⏱️ Expand/Squeeze Block"}
                            </span>
                          </div>

                          {/* Time Modification Drawer */}
                          {isEditingThis && (
                            <div
                              className="mt-3 p-2 rounded bg-black/40 border border-white/10 space-y-2.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div>
                                <div className="flex justify-between text-[8px] font-mono text-[#C9A84C]">
                                  <span>SQUEEZE SCHED (Target)</span>
                                  <span>{shrinkTargetSec}s</span>
                                </div>
                                <div className="flex gap-1.5 mt-1">
                                  <button
                                    onClick={() => {
                                      setShrinkTargetSec(30);
                                      handleShrinkSegment(seg.id);
                                    }}
                                    className="flex-1 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[9px] font-mono font-bold border border-red-500/20"
                                  >
                                    Squeeze to 30s
                                  </button>
                                  <button
                                    onClick={() => {
                                      setShrinkTargetSec(45);
                                      handleShrinkSegment(seg.id);
                                    }}
                                    className="flex-1 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[9px] font-mono font-bold border border-red-500/20"
                                  >
                                    Squeeze to 45s
                                  </button>
                                </div>
                              </div>

                              <div>
                                <div className="flex justify-between text-[8px] font-mono text-[#C9A84C]">
                                  <span>EXPAND SCHED (Target)</span>
                                  <span>{expandTargetSec}s</span>
                                </div>
                                <div className="flex gap-1.5 mt-1">
                                  <button
                                    onClick={() => {
                                      setExpandTargetSec(120);
                                      handleExpandSegment(seg.id, seg.duration);
                                    }}
                                    className="flex-1 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-[9px] font-mono font-bold border border-amber-500/20"
                                  >
                                    Expand +60s
                                  </button>
                                  <button
                                    onClick={() => {
                                      setExpandTargetSec(180);
                                      handleExpandSegment(seg.id, seg.duration);
                                    }}
                                    className="flex-1 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-[9px] font-mono font-bold border border-amber-500/20"
                                  >
                                    Expand +120s
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. DOCUMENT AST TAB */}
              {activeTab === "ast" && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#C9A84C]">
                      Script Abstract Syntax Tree (AST)
                    </span>
                    <span className="text-[8px] bg-indigo-500/20 text-indigo-300 font-mono font-bold px-1.5 py-0.5 rounded border border-indigo-500/10">
                      STRUCT SEC
                    </span>
                  </div>

                  <p className="text-[9px] text-white/40 font-mono leading-normal">
                    The compiler parses raw scripts into semantically structured hierarchical AST nodes. Click any block to view on prompter:
                  </p>

                  <div className="space-y-2 max-h-[46vh] overflow-y-auto pr-1">
                    {astNodes.map((node) => {
                      let badgeColor = "bg-white/10 text-white";
                      if (node.type === "Heading") badgeColor = "bg-purple-500/25 text-purple-300 border border-purple-500/20 font-bold";
                      else if (node.type === "Sponsor") badgeColor = "bg-[#C9A84C]/25 text-[#C9A84C] border border-[#C9A84C]/20 font-semibold";
                      else if (node.type === "Speaker") badgeColor = "bg-[#4F46E5]/25 text-[#A5B4FC] border border-[#4F46E5]/20";
                      else if (node.type === "Pause") badgeColor = "bg-amber-500/20 text-amber-400 border border-amber-500/10";
                      else if (node.type === "Optional") badgeColor = "bg-emerald-500/15 text-emerald-300 border border-emerald-500/10 border-dashed";

                      return (
                        <div
                          key={node.id}
                          className={`p-2 rounded border border-white/5 bg-black/20 text-left text-[10px] transition-all hover:bg-black/40 cursor-pointer`}
                          onClick={() => {
                            // Find matching segment index and focus it
                            const cleanSegId = node.id.replace("ast-heading-", "").replace("ast-sponsor-", "").replace("ast-speaker-", "").replace("ast-pause-", "").replace("ast-optional-", "").replace("ast-text-", "").split("-")[0];
                            const matchingIndex = segments.findIndex(s => s.id.includes(cleanSegId));
                            if (matchingIndex !== -1) {
                              setActiveSegmentIndex(matchingIndex);
                              setPrompterWordIndex(0);
                              addToast(`AST jump -> Focusing section: "${segments[matchingIndex].name}"`);
                            }
                          }}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className={`px-1.5 py-0.2 rounded text-[7px] uppercase font-mono tracking-widest ${badgeColor}`}>
                              {node.type}
                            </span>
                            <span className="font-mono text-[8px] text-white/30">
                              Est: {node.durationEstimate}s
                            </span>
                          </div>
                          {node.speakerName && (
                            <span className="text-[8px] text-[#C9A84C] font-mono block mb-1">
                              🎤 Speaker: {node.speakerName}
                            </span>
                          )}
                          <p className="text-[9px] font-mono text-white/70 truncate">
                            {node.content}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. TIMELINE OPTIMIZER TAB */}
              {activeTab === "optimizer" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#C9A84C]">
                      Production Timeline Optimizer
                    </span>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                      overrunSeconds > 0 ? "bg-red-500/20 text-red-300 border-red-500/20 animate-pulse" : "bg-white/5 text-white/30 border-white/5"
                    }`}>
                      {overrunSeconds > 0 ? "COMPRESSION ACTIVE" : "STABLE"}
                    </span>
                  </div>

                  <div>
                    <label className="text-[9px] font-mono text-white/50 block mb-1">
                      SIMULATE MC OVERRUN: <span className="font-bold text-red-400">+{overrunSeconds}s</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="180"
                      step="15"
                      value={overrunSeconds}
                      onChange={(e) => handleSimulateOverrun(parseInt(e.target.value))}
                      className="w-full accent-red-500 cursor-pointer h-1 rounded bg-white/15"
                    />
                    <div className="flex justify-between text-[8px] font-mono text-white/30 mt-1">
                      <span>Standard Schedule (0s)</span>
                      <span>Heavy Overrun (+3m)</span>
                    </div>
                  </div>

                  {/* Optimization Activity Log Console */}
                  <div>
                    <span className="text-[9px] font-mono text-white/40 block mb-1">Solver Output Terminal:</span>
                    <div className="bg-black/65 border border-white/10 rounded-lg p-2.5 font-mono text-[9px] text-[#22C55E] h-48 overflow-y-auto space-y-1 scrollbar-thin">
                      {optimizerLog.map((logLine, idx) => (
                        <div key={idx} className="leading-relaxed">
                          {logLine}
                        </div>
                      ))}
                    </div>
                  </div>

                  {overrunSeconds > 0 && (
                    <button
                      onClick={() => handleSimulateOverrun(0)}
                      className="w-full py-2 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-400 font-mono text-[9px] font-bold rounded-lg transition-all"
                    >
                      ✓ Reset & Apply Perfect Schedule
                    </button>
                  )}
                </div>
              )}

              {/* 4. AI RESCUE ROOM TAB */}
              {activeTab === "incident" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#C9A84C]">
                      AI Stage Rescue Desk
                    </span>
                    <span className="text-[8px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-mono font-bold border border-red-500/20">
                      EMERGENCY ROOM
                    </span>
                  </div>

                  <p className="text-[9px] text-white/40 font-mono leading-normal">
                    Select a real-time live stage crisis incident below. The decision matrix will formulate a multi-display recovery protocol:
                  </p>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => handleTriggerIncident("DELAYED")}
                      className={`py-1.5 px-1 rounded text-[8px] font-mono font-bold border transition-all truncate cursor-pointer ${
                        activeIncident === "DELAYED"
                          ? "bg-red-500 text-white border-red-500"
                          : "bg-black/30 hover:bg-black/50 text-red-300 border-red-500/20"
                      }`}
                    >
                      ⏳ Late Speaker
                    </button>
                    <button
                      onClick={() => handleTriggerIncident("MIC_FAIL")}
                      className={`py-1.5 px-1 rounded text-[8px] font-mono font-bold border transition-all truncate cursor-pointer ${
                        activeIncident === "MIC_FAIL"
                          ? "bg-red-500 text-white border-red-500"
                          : "bg-black/30 hover:bg-black/50 text-red-300 border-red-500/20"
                      }`}
                    >
                      🎙️ Mic Lost
                    </button>
                    <button
                      onClick={() => handleTriggerIncident("DISTRACT")}
                      className={`py-1.5 px-1 rounded text-[8px] font-mono font-bold border transition-all truncate cursor-pointer ${
                        activeIncident === "DISTRACT"
                          ? "bg-red-500 text-white border-red-500"
                          : "bg-black/30 hover:bg-black/50 text-red-300 border-red-500/20"
                      }`}
                    >
                      📣 Distraction
                    </button>
                  </div>

                  {activeIncident && (
                    <div className="space-y-3 pt-2 border-t border-white/5">
                      {/* Playbook checklist */}
                      <div>
                        <span className="text-[9px] font-mono text-[#C9A84C] block mb-1">Rescue Playbook Steps:</span>
                        <div className="space-y-1.5">
                          {playbookSteps.map((step, idx) => (
                            <div key={idx} className="flex gap-2 items-start bg-black/20 p-1.5 rounded border border-white/5">
                              <span className={`text-[8px] font-mono font-bold px-1 rounded shrink-0 ${
                                step.status === "complete" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400 animate-pulse"
                              }`}>
                                {step.status === "complete" ? "OK" : "PENDING"}
                              </span>
                              <div>
                                <h4 className="text-[9px] font-bold text-white/90 leading-tight">{step.title}</h4>
                                <p className="text-[8px] text-white/40 leading-normal">{step.desc}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action Log */}
                      <div className="bg-black/60 p-2 rounded border border-white/10 font-mono text-[8px] text-red-400 max-h-24 overflow-y-auto space-y-0.5">
                        {incidentLog.map((log, lIdx) => (
                          <div key={lIdx}>{log}</div>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={handleExecutePlaybook}
                          className="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white font-mono text-[9px] font-bold rounded-lg shadow transition-all cursor-pointer"
                        >
                          ⚡ DEPLOY PLAYBOOK
                        </button>
                        <button
                          onClick={handleResetIncident}
                          className="px-2 py-1.5 bg-white/5 hover:bg-white/10 text-white/70 font-mono text-[9px] rounded-lg transition-all cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Rehearsal / Presenter Controls in left sidebar */}
            <div className="pt-4 mt-4 border-t border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono ${teleprompterTheme === "classic" ? "text-gray-500" : "text-white/40"}`}>
                  Presenter Sandbox
                </span>
                <span className="text-[9px] text-[#C9A84C] font-mono">Full Record</span>
              </div>

              {!isRehearsing ? (
                <button
                  onClick={startRehearsal}
                  className="w-full py-2.5 bg-gradient-to-r from-[#4F46E5] to-[#4F46E5]/80 hover:from-[#6366F1] text-white font-mono font-bold text-xs rounded-lg shadow-md shadow-[#4F46E5]/20 flex items-center justify-center gap-2 transition-all transform active:scale-95 cursor-pointer"
                >
                  <Play className="w-4 h-4 text-[#C9A84C]" />
                  START PRACTICE MODE
                </button>
              ) : (
                <button
                  onClick={stopRehearsal}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-xs rounded-lg shadow-md shadow-red-600/20 flex items-center justify-center gap-2 transition-all animate-pulse cursor-pointer"
                >
                  <Minimize2 className="w-4 h-4" />
                  FINISH & RATE RUN
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Middle Column: The Prompter Display (Col Span 6) */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-4 h-full">
          
          <div
            className={`rounded-2xl p-6 flex-grow flex flex-col justify-between border relative shadow-2xl overflow-hidden transition-all duration-300 ${
              themeStyles[teleprompterTheme].prompterBg
            }`}
          >
            {/* Ambient gradients inside screen */}
            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-inherit to-transparent pointer-events-none z-10" />
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-inherit to-transparent pointer-events-none z-10" />
            
            {/* High contrast center target highlighter */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-24 bg-[#4F46E5]/8 border-y border-[#4F46E5]/20 pointer-events-none" />

            <div className="flex justify-between items-center text-[10px] font-mono border-b pb-2 z-10">
              <div className="flex items-center gap-3">
                <span className={themeStyles[teleprompterTheme].textColorSub}>
                  STAGE CONSOLE • SCROLL ENGINE
                </span>
                {/* Manual Override selector */}
                <div className="flex items-center bg-black/45 border border-white/10 rounded-md p-0.5">
                  <button
                    onClick={() => {
                      setScrollingMode("voice");
                      setIsMicActive(true);
                      addToast("Voice Sync Mode active");
                    }}
                    className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold transition-all ${
                      scrollingMode === "voice"
                        ? "bg-[#C9A84C] text-[#050714]"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    VOICE SYNC
                  </button>
                  <button
                    onClick={() => {
                      setScrollingMode("manual");
                      // Deactivate mic when switching to manual — leave it running is a bug
                      if (isMicActive) {
                        setIsMicActive(false);
                        if (recognitionInstance) {
                          try { recognitionInstance.stop(); } catch (e) {}
                        }
                      }
                      addToast("Manual Clicker override enabled");
                    }}
                    className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold transition-all ${
                      scrollingMode === "manual"
                        ? "bg-red-500 text-white"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    MANUAL CLICKER
                  </button>
                </div>
              </div>

              {/* Dynamic Voice Signal Indicator & mini Waveform */}
              <div className="flex items-center gap-2">
                <div className="flex items-end gap-0.5 h-3">
                  {signalBars.map((h, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: `${h}px` }}
                      transition={{ type: "spring", stiffness: 300, damping: 15 }}
                      className={`w-0.5 rounded-full ${
                        scrollingMode === "manual"
                          ? "bg-red-500/30"
                          : isMicActive
                          ? "bg-emerald-400"
                          : "bg-white/20"
                      }`}
                    />
                  ))}
                </div>
                <span className={`font-mono text-[9px] font-bold ${
                  scrollingMode === "manual"
                    ? "text-red-400"
                    : isMicActive
                    ? "text-emerald-400 animate-pulse"
                    : "text-white/40"
                }`}>
                  {scrollingMode === "manual" ? "MANUAL OVERRIDE" : isMicActive ? "VOICE SYNC ACTIVE" : "MIC STANDBY"}
                </span>
              </div>
            </div>

            {/* Event Lifecycle FSM (Finite State Machine) Visual Flow Diagram HUD */}
            <div className="z-10 bg-black/45 border border-white/5 rounded-xl p-2.5 mx-2 my-2 transition-all duration-300">
              <div className="flex justify-between items-center text-[8px] font-mono text-[#C9A84C] mb-1.5 uppercase tracking-wider">
                <span>⚡ Event Lifecycle State Machine</span>
                <span className="font-bold text-white bg-indigo-500/25 px-1.5 py-0.2 rounded animate-pulse">
                  ACTIVE STATE: {stageState}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 text-[8px] font-mono">
                {(["READY", "LIVE", "PAUSED", "RECOVERY", "FINISHED"] as const).map((st, sIdx) => {
                  const isActive = stageState === st;
                  let dotColor = "bg-white/10";
                  let borderClr = "border-transparent text-white/30";
                  if (isActive) {
                    borderClr = "border-[#C9A84C]/50 text-[#C9A84C] bg-[#C9A84C]/10 font-bold";
                    if (st === "READY") dotColor = "bg-blue-400 shadow-md shadow-blue-400/50";
                    else if (st === "LIVE") dotColor = "bg-emerald-400 animate-ping";
                    else if (st === "PAUSED") dotColor = "bg-yellow-400 shadow-md shadow-yellow-400/50";
                    else if (st === "RECOVERY") dotColor = "bg-red-400 animate-pulse shadow-md shadow-red-400/50";
                    else if (st === "FINISHED") dotColor = "bg-purple-400 shadow-md shadow-purple-400/50";
                  }
                  return (
                    <React.Fragment key={st}>
                      <div className={`flex-1 flex items-center gap-1.5 px-2 py-1 rounded border transition-all ${borderClr}`}>
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                        <span className="truncate text-[8px]">{st}</span>
                      </div>
                      {sIdx < 4 && <ChevronRight className="w-2.5 h-2.5 text-white/10 shrink-0" />}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Scrolling Teleprompter Container */}
            <div
              ref={prompterContainerRef}
              className="my-auto py-12 px-2 max-h-[50vh] overflow-y-auto scrollbar-none select-none z-10 text-center"
            >
              {activeWords.length > 0 ? (
                <p
                  className="font-serif leading-loose tracking-wide transition-all transition-transform duration-300 text-center"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {activeWords.map((word, i) => {
                    const isActive = i === prompterWordIndex;
                    const isPassed = i < prompterWordIndex;

                    let wordClass = themeStyles[teleprompterTheme].wordFuture;

                    if (isActive) {
                      wordClass = themeStyles[teleprompterTheme].wordActive;
                    } else if (isPassed) {
                      wordClass = themeStyles[teleprompterTheme].wordPassed;
                    }

                    return (
                      <span key={i} className={`inline-block mx-2.5 my-1.5 transition-all duration-200 ${wordClass}`}>
                        {word}
                      </span>
                    );
                  })}
                </p>
              ) : (
                <div className="text-center text-white/30 font-mono py-16 text-xs">
                  No script text loaded. paste/load script.
                </div>
              )}
            </div>

            {/* Micro Transcribed Text Feedback Overlay */}
            {isMicActive && (
              <div className="p-2.5 rounded-lg bg-black/45 border border-white/5 mx-2 mb-4 text-center z-10">
                <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-widest block mb-1">
                  🔴 Voice Tracking Stream (Live)
                </span>
                <p className="text-[10px] font-mono text-white/80 italic truncate">
                  "{transcriptText || "Awaiting voice alignment input..."}"
                </p>
              </div>
            )}

            {/* Teleprompter Display Console Sliders/Controls */}
            <div className="pt-4 border-t border-white/5 flex flex-wrap justify-between items-center gap-4 z-10">
              
              <div className="flex gap-2">
                <button
                  onClick={toggleMicrophone}
                  className={`px-4 py-2.5 rounded-lg font-mono text-xs font-bold flex items-center gap-2 shadow transition-all ${
                    isMicActive
                      ? "bg-emerald-500 hover:bg-emerald-600 text-white animate-pulse"
                      : "bg-[#4F46E5] hover:bg-[#6366F1] text-white"
                  }`}
                >
                  {isMicActive ? <Mic className="w-4 h-4 text-white" /> : <MicOff className="w-4 h-4 text-white/60" />}
                  {isMicActive ? "VOICE UNLOCKED" : "TURN ON VOICE SCROLL"}
                </button>

                <button
                  onClick={() => {
                    setPrompterWordIndex(0);
                    addToast("Teleprompter timeline rewind completed.");
                  }}
                  className={`p-2.5 rounded-lg transition-all border ${
                    teleprompterTheme === "classic"
                      ? "bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-700"
                      : "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                  }`}
                  title="Rewind script block"
                >
                  <RotateCcw className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Slider for font size control */}
              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-mono ${themeStyles[teleprompterTheme].textColorSub}`}>
                  FONT SIZE
                </span>
                <input
                  type="range"
                  min="24"
                  max="72"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="h-1 w-24 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#C9A84C]"
                />
                <span className="text-xs font-mono font-bold text-[#C9A84C]">{fontSize}px</span>
              </div>
            </div>
          </div>

          {/* Multi-Display Synchronization Grid (Presenter, Producer, Stage Confidence Terminals) */}
          <div className={`rounded-2xl p-4 border transition-all duration-300 ${themeStyles[teleprompterTheme].cardBg}`}>
            <div className="flex justify-between items-center mb-2.5">
              <div className="text-[10px] font-mono text-[#C9A84C] uppercase tracking-wider flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>Multi-Display Broadcast Grid (Real-time Sync)</span>
              </div>
              <span className="text-[8px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded font-bold uppercase tracking-widest">
                Terminals: 3 Connected
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3.5">
              {/* DISPLAY 1: PRESENTER MAIN STAGE */}
              <div className="bg-black/45 border border-white/5 rounded-lg p-2.5 flex flex-col justify-between min-h-[95px]">
                <div className="flex justify-between items-center text-[7px] font-mono text-white/30 border-b border-white/5 pb-1">
                  <span>DISP_01: PRESENTER MON</span>
                  <span className="text-emerald-400 font-bold">1080P SYNC</span>
                </div>
                <div className="py-2 text-center text-[10px] font-serif font-bold text-white/90">
                  {activeWords.length > 0 ? (
                    <div className="truncate">
                      ... <span className="text-[#C9A84C] underline">{activeWords[prompterWordIndex] || ""}</span> {activeWords[prompterWordIndex + 1] || ""} ...
                    </div>
                  ) : (
                    <span className="text-white/20 italic text-[8px]">Standby...</span>
                  )}
                </div>
                <div className="flex justify-between items-center text-[6px] font-mono text-white/20 pt-1 border-t border-white/5">
                  <span>BRIGHTNESS: 100%</span>
                  <span>THEME: {teleprompterTheme.toUpperCase()}</span>
                </div>
              </div>

              {/* DISPLAY 2: PRODUCER CONTROL PANEL */}
              <div className="bg-black/45 border border-white/5 rounded-lg p-2.5 flex flex-col justify-between min-h-[95px]">
                <div className="flex justify-between items-center text-[7px] font-mono text-white/30 border-b border-white/5 pb-1">
                  <span>DISP_02: PRODUCER HUD</span>
                  <span className="text-[#C9A84C] font-bold">MASTER CONSOLE</span>
                </div>
                <div className="py-1 text-left font-mono text-[8px] space-y-0.5 text-white/80">
                  <div className="flex justify-between">
                    <span>Active Seg:</span>
                    <span className="text-indigo-300 font-bold">#{activeSegmentIndex + 1}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Spoken Words:</span>
                    <span>{prompterWordIndex} / {activeWords.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>MC Cadence:</span>
                    <span className="text-emerald-400">{currentWPM > 0 ? `${currentWPM} WPM` : "Idle"}</span>
                  </div>
                </div>
                <div className="text-[6px] font-mono text-[#C9A84C]/80 bg-[#C9A84C]/10 px-1 py-0.2 rounded text-center truncate">
                  Next Seg: {activeSegmentIndex < segments.length - 1 ? segments[activeSegmentIndex + 1].name : "EOF"}
                </div>
              </div>

              {/* DISPLAY 3: CONFIDENCE FLOOR MONITOR */}
              <div className={`border rounded-lg p-2.5 flex flex-col justify-between min-h-[95px] transition-all duration-300 ${
                activeIncident 
                  ? "bg-red-950/40 border-red-500/30 text-red-300 animate-pulse" 
                  : "bg-black/45 border-white/5 text-white/80"
              }`}>
                <div className="flex justify-between items-center text-[7px] font-mono text-white/30 border-b border-white/5 pb-1">
                  <span>DISP_03: CONFIDENCE SCREEN</span>
                  <span className={activeIncident ? "text-red-400 font-bold" : "text-white/40"}>
                    {activeIncident ? "CRISIS ACTIVE" : "STABLE"}
                  </span>
                </div>
                <div className="py-2 text-center">
                  {activeIncident ? (
                    <span className="text-[9px] font-mono text-red-400 font-extrabold animate-bounce tracking-tight">
                      ⚠️ {activeIncident === "DELAYED" ? "DELAY PROTOCOL DEPLOYED" : activeIncident === "MIC_FAIL" ? "SWITCHING TO CLICKER" : "RECLAIMING ROOM FOCUS"}
                    </span>
                  ) : (
                    <div className="text-center">
                      <span className="text-[12px] font-mono font-extrabold text-[#C9A84C]">
                        {Math.floor(remainingDuration / 60)}m {remainingDuration % 60}s
                      </span>
                      <span className="text-[6px] text-white/30 block">BROADCAST REMAINING</span>
                    </div>
                  )}
                </div>
                <div className="flex justify-between items-center text-[6px] font-mono text-white/20 pt-1 border-t border-white/5">
                  <span>V-SYNC: LOCKED</span>
                  <span>LATENCY: 4ms</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Rescue tools & Pacing Advisor & Quick notes (Col Span 3) */}
        <div className="lg:col-span-3 flex flex-col justify-between gap-4 h-full overflow-y-auto pr-1">
          
          {/* Section 1: AI Line Injection & Incident Rescue Deck */}
          <div
            className={`rounded-2xl p-4 border flex flex-col justify-between gap-3.5 transition-all duration-300 ${
              themeStyles[teleprompterTheme].cardBg
            }`}
          >
            <div>
              <div className="text-[10px] font-mono text-[#C9A84C] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C9A84C] animate-pulse" />
                <span>AI Stage Line Injection</span>
              </div>
              
              <p className={`text-[10px] leading-relaxed mb-3 ${themeStyles[teleprompterTheme].textColorSub}`}>
                Need to announce a sudden change? Type it and let the AI weave it naturally into the active script!
              </p>

              <textarea
                value={injectionInput}
                onChange={(e) => setInjectionInput(e.target.value)}
                placeholder="Example: Announce that Dr. Davis table 4 is the charity winner..."
                className={`w-full h-18 rounded-lg p-2.5 text-[11px] font-mono outline-none border transition-all ${
                  themeStyles[teleprompterTheme].inputBg
                }`}
              />

              <button
                onClick={handleLineInjection}
                disabled={isAIOperating}
                className="w-full mt-2 py-2 bg-[#4F46E5]/20 hover:bg-[#4F46E5]/35 text-white font-mono text-xs font-bold rounded border border-[#4F46E5]/40 flex items-center justify-center gap-1.5 transition-all"
              >
                {isAIOperating ? (
                  <Clock className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#C9A84C]" />
                )}
                WEAVE & INJECT LINE
              </button>
            </div>

            {/* Live Pace Coach monitor */}
            <div className={`p-3 rounded-lg border text-center ${teleprompterTheme === "classic" ? "bg-gray-50 border-gray-200" : "bg-black/30 border-white/5"}`}>
              <div className={`text-[9px] font-mono uppercase ${themeStyles[teleprompterTheme].textColorSub}`}>
                LIVE VOCAL COACHING
              </div>
              <div className="flex items-center justify-center gap-1.5 my-1">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span className="text-base font-mono font-bold text-emerald-400">
                  {currentWPM > 0 ? `${currentWPM} WPM` : "Awaiting Voice"}
                </span>
              </div>
              <p className={`text-[9px] font-mono ${themeStyles[teleprompterTheme].textColorMain}`}>
                {paceAdvice}
              </p>
            </div>
          </div>

          {/* Section 2: Quick Notes Sticky Pad */}
          <div
            className={`rounded-2xl p-4 border flex flex-col justify-between transition-all duration-300 ${
              themeStyles[teleprompterTheme].cardBg
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#C9A84C]">
                Quick Notes Pad
              </div>
              <button
                onClick={() => setShowNotes(!showNotes)}
                className="text-[9px] font-mono text-white/40 hover:text-white"
              >
                {showNotes ? "Collapse" : "Expand"}
              </button>
            </div>

            {showNotes && (
              <textarea
                value={quickNotes}
                onChange={(e) => setQuickNotes(e.target.value)}
                placeholder="Type sudden notes or winner names here..."
                className={`w-full h-28 text-[11px] font-mono rounded-lg p-2 focus:outline-none border ${
                  teleprompterTheme === "classic"
                    ? "bg-yellow-50 border-yellow-200 text-yellow-900"
                    : "bg-black/40 border-white/5 text-[#F0F4FF]/75"
                }`}
              />
            )}
          </div>
        </div>
      </div>

      {/* 3. Rehearsal Performance score card Modal */}
      {showScorecard && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-xl bg-[#0D1233] border border-white/10 rounded-2xl p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setShowScorecard(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-white/5 rounded-full text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-3">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-serif font-bold text-white mb-1">
                Rehearsal Performance Scorecard
              </h3>
              <p className="text-xs font-mono text-[#F0F4FF]/45">
                Practice run compiled on standard MC metrics
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-black/30 border border-white/5 rounded-lg p-3 text-center">
                <span className="text-[9px] font-mono text-white/40 block uppercase">Total Time</span>
                <span className="text-lg font-mono font-bold text-[#C9A84C]">
                  {Math.floor(rehearsalDuration / 60)}m {rehearsalDuration % 60}s
                </span>
              </div>
              <div className="bg-black/30 border border-white/5 rounded-lg p-3 text-center">
                <span className="text-[9px] font-mono text-white/40 block uppercase">Words Spoken</span>
                <span className="text-lg font-mono font-bold text-[#C9A84C]">
                  {wordsSpokenCount}
                </span>
              </div>
              <div className="bg-black/30 border border-white/5 rounded-lg p-3 text-center">
                <span className="text-[9px] font-mono text-white/40 block uppercase">Average WPM</span>
                <span className="text-lg font-mono font-bold text-[#C9A84C]">
                  {rehearsalWPMHistory.length > 0
                    ? Math.round(
                        rehearsalWPMHistory.reduce((s, x) => s + x, 0) /
                          rehearsalWPMHistory.length
                      )
                    : 135}
                </span>
              </div>
            </div>

            {/* Vocal Pacing Outliers & Incidents */}
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 mb-6">
              <span className="text-[10px] font-mono text-[#C9A84C] uppercase tracking-wider block mb-2 font-bold">
                ⚠️ Vocal Pacing Outliers & Incidents ({vocalIncidents.length})
              </span>
              {vocalIncidents.length > 0 ? (
                <div className="space-y-2 max-h-[16vh] overflow-y-auto pr-1 scrollbar-thin">
                  {vocalIncidents.map((incident, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center bg-black/30 p-2 rounded border border-white/5 text-[10px] font-mono"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-white/40">[{incident.time}]</span>
                        <span className={incident.pace === "Too Fast" ? "text-red-400 font-bold" : "text-amber-500 font-bold"}>
                          {incident.pace === "Too Fast" ? "⚡ TOO FAST" : "🐢 TOO SLOW"}
                        </span>
                        <span className="text-white/60 truncate max-w-[180px]">({incident.segmentName})</span>
                      </div>
                      <span className="text-white/80 font-bold">{incident.wpm} WPM</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] font-mono text-emerald-400 italic text-center py-2">
                  Excellent vocal control! No fast or slow pacing outliers were detected during this rehearsal.
                </p>
              )}
            </div>

            {/* AI Advisor speech score summary */}
            <div className="bg-[#12183D] border border-[#4F46E5]/20 rounded-xl p-4.5 mb-6">
              <div className="flex items-center gap-2 mb-2 text-xs font-mono font-bold text-white">
                <Sparkles className="w-4 h-4 text-[#C9A84C] animate-pulse" />
                <span>AI Vocal Coach Performance Evaluation</span>
              </div>
              <p className="text-xs text-white/70 leading-relaxed font-mono">
                "Outstanding rehearsal! Your vocal flow was remarkably consistent. Your average rate of speaking settled at a standard 135 WPM, perfect for professional charity fundraisers. Keep your pauses at bullet points slightly longer to give the crowd time to respond!"
              </p>
            </div>

            <button
              onClick={() => setShowScorecard(false)}
              className="w-full py-3 bg-[#4F46E5] hover:bg-[#6366F1] text-white font-mono font-bold text-xs rounded-xl"
            >
              LOCK IN DATA & RESUME CONSOLE
            </button>
          </motion.div>
        </div>
      )}

      {/* 4. Minimal Footer with Theme Controls */}
      <div
        className={`py-3 px-6 text-center text-[10px] font-mono border-t flex flex-wrap justify-between items-center gap-3 transition-colors duration-300 ${
          themeStyles[teleprompterTheme].footer
        }`}
      >
        <span>
          LIME_STAGE CONFIDENCE WORKSPACE • AUTO_SAVE ENABLED • PRESS ANY KEY TO ADVANCE DIRECTLY
        </span>

        {/* Theme control panel button selector */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] uppercase tracking-wider text-white/40">Theme Control:</span>
          <div className="flex bg-black/40 border border-white/10 rounded p-0.5">
            <button
              onClick={() => {
                setTeleprompterTheme("classic");
                addToast("High-contrast Classic style active");
              }}
              className={`px-2 py-1 rounded text-[9px] font-mono font-bold transition-all ${
                teleprompterTheme === "classic"
                  ? "bg-white text-black border border-gray-300"
                  : "text-white/40 hover:text-white"
              }`}
            >
              CLASSIC
            </button>
            <button
              onClick={() => {
                setTeleprompterTheme("modern");
                addToast("Modern style active");
              }}
              className={`px-2 py-1 rounded text-[9px] font-mono font-bold transition-all ${
                teleprompterTheme === "modern"
                  ? "bg-indigo-600 text-white"
                  : "text-white/40 hover:text-white"
              }`}
            >
              MODERN
            </button>
            <button
              onClick={() => {
                setTeleprompterTheme("night");
                addToast("Amber Night style active");
              }}
              className={`px-2 py-1 rounded text-[9px] font-mono font-bold transition-all ${
                teleprompterTheme === "night"
                  ? "bg-amber-500 text-black animate-pulse"
                  : "text-white/40 hover:text-white"
              }`}
            >
              NIGHT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
