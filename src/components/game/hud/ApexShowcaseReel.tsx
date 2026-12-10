import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  ExternalLink,
  ChevronUp,
  Maximize2,
  Minimize2,
  Sparkles,
  Flame,
  Zap,
  Compass,
  Search,
  Check,
  Sun,
  Moon,
  Sunset,
} from 'lucide-react';

interface ApexShowcaseReelProps {
  isOpen: boolean;
  onClose: () => void;
  onPlayGame?: () => void;
  initialScene?: number;
}

const COLOR_SPECS = [
  { id: 'cyan', name: 'Cyber Cyan', hex: '#00e5ff', glow: '#00f0ff', accent: '#0077ff' },
  { id: 'crimson', name: 'Hyper Crimson', hex: '#ff003c', glow: '#ff0055', accent: '#990022' },
  { id: 'violet', name: 'Synth Violet', hex: '#b000ff', glow: '#e000ff', accent: '#ff00aa' },
  { id: 'gold', name: 'Solar Gold', hex: '#ffb700', glow: '#ffd700', accent: '#ff8800' },
  { id: 'emerald', name: 'Matrix Emerald', hex: '#00e676', glow: '#00ffaa', accent: '#006633' },
];

export function ApexShowcaseReel({
  isOpen,
  onClose,
  onPlayGame,
  initialScene = 0,
}: ApexShowcaseReelProps) {
  // 5 Distinct Scenes matching the video:
  // 0: Studio Car Reveal (0.0s - 2.0s)
  // 1: Search Bar & Apex Horizon 4K Logo (2.0s - 4.2s)
  // 2: 3-Tier Drift Montage ("Drive the Dream") (4.2s - 6.5s)
  // 3: 3-Tier Time-of-Day Comparison ("High-Noon / Sunset / Midnight") (6.5s - 8.2s)
  // 4: Grand Finale CTA ("PLAY APEX HORIZON 4K NOW") (8.2s - 10.0s)
  const [currentScene, setCurrentScene] = useState(initialScene);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [typedUrl, setTypedUrl] = useState('');
  const [isCinemaMode, setIsCinemaMode] = useState(false);

  // Interactive Live Customization inside the Reel!
  const [selectedColor, setSelectedColor] = useState(COLOR_SPECS[0]);
  const [activeTimeOfDay, setActiveTimeOfDay] = useState<'noon' | 'sunset' | 'midnight'>('noon');

  // Audio Context ref for synthesized cinematic reel soundscape & trailer music
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(true);
  const isMutedRef = useRef<boolean>(false);
  const touchStartYRef = useRef<number | null>(null);

  isPlayingRef.current = isPlaying;
  isMutedRef.current = isMuted;

  const TOTAL_DURATION_MS = 10000; // 10 seconds total loop

  // Initialize or resume AudioContext
  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  // Trailer Sound Effects Engine (Procedural Web Audio)
  const playCinematicSound = useCallback((type: 'sub-drop' | 'typing' | 'logo-riser' | 'engine-rev' | 'tire-screech' | 'warp-whoosh' | 'synth-chord') => {
    if (isMutedRef.current) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      if (type === 'sub-drop') {
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        sub.type = 'sine';
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 1.2);
        sub.frequency.setValueAtTime(65, now);
        sub.frequency.exponentialRampToValueAtTime(28, now + 1.4);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, now);
        filter.frequency.exponentialRampToValueAtTime(90, now + 1.2);

        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        sub.start(now);
        osc.stop(now + 1.4);
        sub.stop(now + 1.4);
      } else if (type === 'typing') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(950 + Math.random() * 350, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'logo-riser') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.6);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.75);
      } else if (type === 'engine-rev') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(700, now);
        filter.frequency.exponentialRampToValueAtTime(3200, now + 0.85);
        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(80, now);
        osc1.frequency.exponentialRampToValueAtTime(290, now + 0.9);
        osc2.frequency.setValueAtTime(81.2, now);
        osc2.frequency.exponentialRampToValueAtTime(292.5, now + 0.9);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.15);
        osc2.stop(now + 1.15);
      } else if (type === 'tire-screech') {
        const bufferSize = ctx.sampleRate * 0.45;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.45;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1550, now);
        filter.Q.setValueAtTime(6.5, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.45);
      } else if (type === 'warp-whoosh') {
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        sub.type = 'sawtooth';
        osc.frequency.setValueAtTime(85, now);
        osc.frequency.exponentialRampToValueAtTime(950, now + 0.6);
        sub.frequency.setValueAtTime(120, now);
        sub.frequency.exponentialRampToValueAtTime(450, now + 0.6);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.connect(gain);
        sub.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        sub.start(now);
        osc.stop(now + 0.8);
        sub.stop(now + 0.8);
      } else if (type === 'synth-chord') {
        [220, 277.18, 329.63, 440].forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.7);
        });
      }
    } catch {
      // Audio gracefully managed
    }
  }, [getAudioContext]);

  // Main Reel Timeline Loop
  useEffect(() => {
    if (!isOpen) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    startTimeRef.current = performance.now() - pausedTimeRef.current;
    let lastSceneIndex = -1;

    const targetUrl = 'wining.free.je';

    const tick = (now: number) => {
      if (!isPlayingRef.current) {
        animFrameRef.current = requestAnimationFrame(tick);
        return;
      }

      const elapsed = (now - startTimeRef.current) % TOTAL_DURATION_MS;
      pausedTimeRef.current = elapsed;
      const progressRatio = elapsed / TOTAL_DURATION_MS;
      setProgress(progressRatio * 100);

      // Determine scene by elapsed ms
      let scene = 0;
      if (elapsed < 2000) {
        scene = 0; // Studio Car Reveal
      } else if (elapsed < 4200) {
        scene = 1; // Search Bar & Logo
      } else if (elapsed < 6500) {
        scene = 2; // 3-Tier Drift Montage
      } else if (elapsed < 8200) {
        scene = 3; // 3-Tier Time of Day
      } else {
        scene = 4; // Final CTA
      }

      // Handle typewriter effect for scene 1 (elapsed 2000 -> 3600 ms)
      if (scene === 1) {
        const typeProgress = Math.min(1, Math.max(0, (elapsed - 2200) / 1100));
        const charsToShow = Math.floor(typeProgress * targetUrl.length);
        const nextTyped = targetUrl.slice(0, charsToShow);
        setTypedUrl(nextTyped);
      } else if (scene > 1) {
        setTypedUrl(targetUrl);
      } else {
        setTypedUrl('');
      }

      // Play audio cues on scene transitions
      if (scene !== lastSceneIndex) {
        if (scene === 0) playCinematicSound('sub-drop');
        if (scene === 1) {
          playCinematicSound('typing');
          setTimeout(() => playCinematicSound('logo-riser'), 750);
        }
        if (scene === 2) {
          playCinematicSound('engine-rev');
          setTimeout(() => playCinematicSound('tire-screech'), 400);
          setTimeout(() => playCinematicSound('synth-chord'), 800);
        }
        if (scene === 3) {
          playCinematicSound('engine-rev');
          setTimeout(() => playCinematicSound('synth-chord'), 600);
        }
        if (scene === 4) {
          playCinematicSound('warp-whoosh');
          setTimeout(() => playCinematicSound('sub-drop'), 200);
        }
        lastSceneIndex = scene;
        setCurrentScene(scene);
      }

      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isOpen, playCinematicSound]);

  // Touch Swipe-Up Detection for Mobile Reel Launch
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
    if (deltaY < -50 && currentScene === 4) {
      // Swiped UP on the final scene!
      handleStartGame();
    }
    touchStartYRef.current = null;
  };

  if (!isOpen) return null;

  const handleTogglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        startTimeRef.current = performance.now() - pausedTimeRef.current;
        getAudioContext();
      }
      return next;
    });
  };

  const handleRestart = () => {
    pausedTimeRef.current = 0;
    startTimeRef.current = performance.now();
    setCurrentScene(0);
    setProgress(0);
    setIsPlaying(true);
    playCinematicSound('sub-drop');
  };

  const handleSeekScene = (sceneIndex: number) => {
    const sceneTimes = [0, 2050, 4250, 6550, 8250];
    const targetMs = sceneTimes[sceneIndex];
    pausedTimeRef.current = targetMs;
    startTimeRef.current = performance.now() - targetMs;
    setCurrentScene(sceneIndex);
    setProgress((targetMs / TOTAL_DURATION_MS) * 100);
    setIsPlaying(true);
  };

  const handleStartGame = () => {
    playCinematicSound('engine-rev');
    onClose();
    if (onPlayGame) {
      onPlayGame();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Apex Horizon 4K Promo Reel Video Showcase"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-2xl select-none animate-in fade-in duration-200"
    >
      {/* Container: Smartphone 9:16 Frame or Cinema View */}
      <div
        className={`relative flex flex-col items-center justify-center transition-all duration-300 ${
          isCinemaMode
            ? 'w-full h-full max-w-5xl max-h-[96vh]'
            : 'w-full max-w-[410px] h-[92vh] max-h-[840px]'
        }`}
      >
        {/* Smartphone Bezel Styling (When not in full cinema mode) */}
        <div
          className={`relative w-full h-full overflow-hidden flex flex-col bg-[#050608] shadow-[0_0_100px_rgba(0,229,255,0.35)] border border-cyan-500/40 ${
            isCinemaMode ? 'rounded-2xl' : 'rounded-[40px] ring-4 ring-white/10'
          }`}
        >
          {/* Top Dynamic Island / Speaker Notch */}
          {!isCinemaMode && (
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/80 border border-white/10 shadow-lg">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              <div className="w-12 h-1 rounded-full bg-white/20" />
            </div>
          )}

          {/* Top Quick Bar: Close, Cinema Mode, Sound Toggle */}
          <div className="absolute top-3.5 right-3.5 left-3.5 z-40 flex items-center justify-between text-white pointer-events-auto">
            {/* Live Indicator Badge */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-cyan-500/40 text-[11px] font-mono text-cyan-300 shadow-md">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]" />
              <span className="font-extrabold tracking-wider">APEX REEL • 4K</span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Sound Toggle */}
              <button
                type="button"
                onClick={() => {
                  getAudioContext();
                  setIsMuted((prev) => !prev);
                }}
                className="p-2 rounded-xl bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/15 text-slate-200 hover:text-white transition-all cursor-pointer shadow-md"
                title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-300 animate-pulse" />}
              </button>

              {/* Cinema Mode Toggle */}
              <button
                type="button"
                onClick={() => setIsCinemaMode((prev) => !prev)}
                className="p-2 rounded-xl bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/15 text-slate-200 hover:text-white transition-all cursor-pointer shadow-md"
                title={isCinemaMode ? 'Phone Frame' : 'Cinema Mode'}
                aria-label="Toggle frame size"
              >
                {isCinemaMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white transition-all cursor-pointer shadow-md"
                title="Close Showcase"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* MAIN VIDEO DISPLAY AREA */}
          <div className="relative flex-1 w-full h-full overflow-hidden bg-black flex flex-col">
            {/* SCENE 0: Studio Car Reveal (0.0s - 2.0s) */}
            {currentScene === 0 && (
              <div className="relative w-full h-full flex flex-col justify-end items-center overflow-hidden bg-gradient-to-b from-[#04060a] via-[#080c14] to-[#020306] animate-in fade-in duration-300">
                {/* Dark Studio Rim Lighting Columns (Magenta Left, Cyan Right) */}
                <div className="absolute top-0 left-2 w-36 h-full bg-gradient-to-r from-pink-600/30 to-transparent blur-3xl pointer-events-none" />
                <div className="absolute top-0 right-2 w-36 h-full bg-gradient-to-l from-cyan-500/30 to-transparent blur-3xl pointer-events-none" />

                {/* Overhead Studio Softbox Light Glow */}
                <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-white/15 via-cyan-500/10 to-transparent blur-2xl pointer-events-none" />

                {/* Detailed Front-Three-Quarter Hypercar Vector Visual */}
                <div className="relative w-full max-w-[380px] pb-12 flex flex-col items-center z-10 transition-transform duration-1000 scale-100 group-hover:scale-105">
                  <div className="relative w-full aspect-[4/3] flex items-center justify-center">
                    <SennaStudioVector primaryColor={selectedColor.hex} glowColor={selectedColor.glow} />
                  </div>
                </div>

                {/* Wet Floor Mirror Reflection Gradient */}
                <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black via-black/85 to-transparent z-20 pointer-events-none" />

                {/* Subtitle Accent */}
                <div className="absolute bottom-6 inset-x-0 text-center z-30 pointer-events-none flex flex-col items-center gap-1">
                  <span className="text-[12px] font-mono tracking-widest text-slate-300 uppercase drop-shadow font-semibold">
                    APEX HORIZON • SENNA SPEC
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400/80">
                    4K ULTRA PBR AUTOMOTIVE SIMULATION
                  </span>
                </div>
              </div>
            )}

            {/* SCENE 1: Search Bar & Apex Horizon 4K Logo (2.0s - 4.2s) */}
            {currentScene === 1 && (
              <div className="relative w-full h-full flex flex-col justify-center items-center overflow-hidden bg-gradient-to-b from-[#080b12] to-[#020305] animate-in fade-in duration-200">
                {/* Blurred Car Background */}
                <div className="absolute inset-0 flex items-center justify-center opacity-35 filter blur-lg scale-110 pointer-events-none">
                  <SennaStudioVector primaryColor={selectedColor.hex} glowColor={selectedColor.glow} />
                </div>
                <div className="absolute inset-0 bg-black/65 backdrop-blur-sm pointer-events-none" />

                {/* Search Bar (Top Area - Matching Video 00:02) */}
                <div className="relative z-20 w-11/12 max-w-[340px] mb-8 -translate-y-6 animate-in slide-in-from-top-4 duration-300">
                  <div className="flex items-center gap-3 px-4 py-3.5 rounded-full bg-white text-slate-900 shadow-[0_12px_40px_rgba(0,0,0,0.9)] border border-slate-200">
                    <Search className="w-5 h-5 text-slate-800 shrink-0 stroke-[2.5]" />
                    <span className="font-sans font-semibold text-base tracking-tight text-slate-900 flex items-center">
                      <span>{typedUrl}</span>
                      <span className="w-0.5 h-5 ml-0.5 bg-cyan-600 animate-pulse" />
                    </span>
                  </div>
                </div>

                {/* Animated Iconic Apex Horizon 4K Logo Badge (Matching Video 00:03) */}
                <div className="relative z-20 flex flex-col items-center animate-in zoom-in-75 duration-300">
                  <ApexHorizonLogoBadge size="large" />
                </div>

                {/* Street Backdrop Blur Overlay */}
                <div className="absolute bottom-5 inset-x-0 text-center z-20 text-[11px] font-mono text-cyan-300 font-semibold tracking-widest uppercase">
                  OFFICIAL BROWSER PORTAL • wining.free.je
                </div>
              </div>
            )}

            {/* SCENE 2: 3-Tier Drift Montage ("Drive the Dream") (4.2s - 6.5s) */}
            {currentScene === 2 && (
              <div className="relative w-full h-full flex flex-col divide-y-2 divide-cyan-500/40 bg-black overflow-hidden animate-in fade-in duration-200">
                {/* TIER 1: Rear Pursuit Drift ("DRIVE THE DREAM") */}
                <div className="relative flex-1 w-full overflow-hidden bg-[#0a0d14] flex items-center justify-center group">
                  <RearDriftVisual />
                  {/* Badge */}
                  <div className="absolute top-3 left-3 z-30 px-3 py-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-cyan-400/80 text-white font-display font-black text-xs italic tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_rgba(0,229,255,0.45)]">
                    <Flame className="w-3.5 h-3.5 text-cyan-400" />
                    <span>DRIVE THE DREAM</span>
                  </div>
                </div>

                {/* TIER 2: Profile Drift Slide ("CUSTOMIZE YOUR RIDE") */}
                <div className="relative flex-1 w-full overflow-hidden bg-[#080a0f] flex items-center justify-center">
                  <SideDriftVisual carColor={selectedColor.hex} />
                  {/* Badge */}
                  <div className="absolute top-3 left-3 z-30 px-3 py-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-pink-500/80 text-cyan-300 font-display font-black text-xs italic tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_rgba(255,0,119,0.45)]">
                    <Zap className="w-3.5 h-3.5 text-pink-400" />
                    <span>CUSTOMIZE YOUR RIDE</span>
                  </div>

                  {/* Interactive In-Reel Paint Palette (Bonus feature!) */}
                  <div className="absolute bottom-2.5 right-3 z-30 flex items-center gap-1.5 bg-black/70 backdrop-blur-md p-1.5 rounded-full border border-white/15">
                    {COLOR_SPECS.map((spec) => (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => {
                          setSelectedColor(spec);
                          playCinematicSound('synth-chord');
                        }}
                        className={`w-4 h-4 rounded-full border transition-all ${
                          selectedColor.id === spec.id ? 'scale-125 border-white ring-2 ring-cyan-400' : 'border-transparent opacity-75'
                        }`}
                        style={{ backgroundColor: spec.hex }}
                        title={spec.name}
                      />
                    ))}
                  </div>
                </div>

                {/* TIER 3: City Pursuit ("5 distinct districts - Downtown Cyber Core") */}
                <div className="relative flex-1 w-full overflow-hidden bg-[#06080c] flex items-center justify-center">
                  <CityPursuitVisual />
                  {/* Technical Callout Overlay */}
                  <div className="absolute bottom-3 left-3 z-30 flex flex-col font-mono text-[10px]">
                    <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                      <span className="w-2.5 h-0.5 bg-cyan-400" />
                      <span>5 distinct districts</span>
                    </div>
                    <div className="text-white font-bold text-sm tracking-wide flex items-center gap-1 text-cyan-200 font-display italic">
                      Downtown Cyber Core
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 3: 3-Tier Time of Day Comparison (6.5s - 8.2s) */}
            {currentScene === 3 && (
              <div className="relative w-full h-full flex flex-col divide-y-2 divide-amber-400/40 bg-black overflow-hidden animate-in fade-in duration-200">
                {/* TIER 1: High-Noon Sunshine */}
                <div className="relative flex-1 w-full overflow-hidden bg-gradient-to-r from-sky-400 via-sky-300 to-sky-500 flex items-center justify-center">
                  <DaylightDriftVisual />
                  <div className="absolute bottom-2.5 left-3 z-30 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-amber-300/70 text-white font-display font-bold text-xs shadow-lg flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    <span>High-Noon Sunshine</span>
                  </div>
                </div>

                {/* TIER 2: Sunset / Golden Hour */}
                <div className="relative flex-1 w-full overflow-hidden bg-gradient-to-r from-amber-600 via-orange-500 to-rose-700 flex items-center justify-center">
                  <SunsetDriftVisual />
                  <div className="absolute bottom-2.5 left-3 z-30 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-orange-400/70 text-white font-display font-bold text-xs shadow-lg flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-400" />
                    <span>Neo Golden Hour</span>
                  </div>
                </div>

                {/* TIER 3: Dynamic Time-of-Day (Neon Midnight with Circular Radar Map) */}
                <div className="relative flex-1 w-full overflow-hidden bg-[#04060a] flex items-center justify-center">
                  <MidnightDriftVisual />

                  {/* Circular Radar HUD Mini-Map Overlay (as seen in video frame 00:07!) */}
                  <div className="absolute left-3 top-2 bottom-2 aspect-square z-30 rounded-2xl bg-black/85 backdrop-blur-md border border-cyan-400/70 p-1 flex items-center justify-center shadow-[0_0_25px_rgba(0,229,255,0.45)]">
                    <MiniRadarGraphic />
                  </div>

                  <div className="absolute right-3 bottom-3 z-30 px-3.5 py-1 rounded-full bg-black/85 backdrop-blur-md border border-cyan-400/80 text-cyan-200 font-display font-bold text-xs shadow-lg">
                    Dynamic Time-of-Day
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 4: Grand Finale CTA ("PLAY APEX HORIZON 4K NOW") (8.2s - 10.0s) */}
            {currentScene === 4 && (
              <div className="relative w-full h-full flex flex-col justify-between items-center p-5 overflow-hidden bg-[#040507] text-white animate-in zoom-in-95 duration-200">
                {/* High Speed Neon Warp Speed Streaks */}
                <WarpSpeedStreaks />

                {/* Supercar Diagonal Drift with Glowing Tail Trails */}
                <div className="relative z-10 w-full flex items-center justify-center my-auto scale-110">
                  <SennaWarpSpeedCar primaryColor={selectedColor.hex} />
                </div>

                {/* Top Section: Logo & Bold Headline */}
                <div className="relative z-20 flex flex-col items-center text-center mt-6 space-y-2">
                  <ApexHorizonLogoBadge size="medium" />

                  <h3 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white uppercase italic drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
                    PLAY APEX HORIZON 4K NOW
                  </h3>
                </div>

                {/* Bottom Section: Animated Chevron Swipe Up & Pill Button */}
                <div className="relative z-20 flex flex-col items-center space-y-2.5 mb-4 w-full">
                  {/* Bouncing Chevron */}
                  <div className="flex flex-col items-center animate-bounce text-cyan-300">
                    <ChevronUp className="w-6 h-6 stroke-[3]" />
                    <span className="text-xs font-mono font-bold tracking-wider uppercase text-white drop-shadow">
                      Swipe Up / Click to Play
                    </span>
                  </div>

                  {/* Pulsing Pill CTA Button */}
                  <button
                    type="button"
                    onClick={handleStartGame}
                    className="w-full max-w-[290px] py-3.5 px-6 rounded-full bg-gradient-to-r from-[#9900ef] via-[#ff0077] to-[#00f0ff] p-[2px] transition-transform active:scale-95 hover:scale-105 cursor-pointer shadow-[0_0_35px_rgba(255,0,119,0.7)]"
                  >
                    <div className="w-full h-full bg-[#0a0c14] hover:bg-[#121624] rounded-full py-2.5 px-5 flex items-center justify-center gap-2 transition-colors">
                      <span className="font-mono font-black text-sm tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-pink-300">
                        wining.free.je
                      </span>
                      <ExternalLink className="w-4 h-4 text-cyan-300 shrink-0" />
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* BOTTOM CONTROLS & TIMELINE SCRUB BAR */}
          <div className="relative z-40 w-full bg-[#090b10]/95 backdrop-blur-md border-t border-white/10 p-3 flex flex-col gap-2">
            {/* 5-Scene Progress Segment Bar */}
            <div className="flex items-center gap-1.5 w-full">
              {[0, 1, 2, 3, 4].map((idx) => {
                const isActive = currentScene === idx;
                const isPassed = currentScene > idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSeekScene(idx)}
                    aria-label={`Jump to scene ${idx + 1}`}
                    className="relative flex-1 h-2 rounded-full overflow-hidden bg-white/15 cursor-pointer group"
                  >
                    <div
                      className={`h-full transition-all duration-100 ${
                        isPassed
                          ? 'w-full bg-cyan-400'
                          : isActive
                          ? 'bg-gradient-to-r from-cyan-400 to-pink-500'
                          : 'w-0'
                      }`}
                      style={{
                        width: isActive
                          ? `${Math.max(
                              0,
                              Math.min(
                                100,
                                ((progress - [0, 20, 42, 65, 82][idx]) /
                                  ([20, 22, 23, 17, 18][idx])) *
                                  100
                              )
                            )}%`
                          : isPassed
                          ? '100%'
                          : '0%',
                      }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Play/Pause, Restart, and Play Game CTA Buttons */}
            <div className="flex items-center justify-between text-xs font-mono text-slate-300 pt-0.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-cyan-300" />}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
                  title="Replay from Beginning"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] text-cyan-400 font-bold">
                  Scene {currentScene + 1}/5
                </span>
              </div>

              <button
                type="button"
                onClick={handleStartGame}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-sans font-bold text-xs tracking-wide shadow-md shadow-cyan-500/30 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Drive Now</span>
                <Zap className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// HIGH-FIDELITY VECTOR GRAPHICS & VISUALS
// ==========================================

/**
 * High-Fidelity SVG of the iconic "Apex HORIZON 4K" Logo Badge
 * Recreated with exact colors, racing wings, and typography from video frames (00:03 & 00:08)
 */
export function ApexHorizonLogoBadge({ size = 'medium' }: { size?: 'small' | 'medium' | 'large' }) {
  const scale = size === 'large' ? 1.25 : size === 'small' ? 0.75 : 1.0;

  return (
    <div
      className="relative flex flex-col items-center select-none"
      style={{ transform: `scale(${scale})` }}
    >
      <svg
        viewBox="0 0 320 180"
        className="w-64 sm:w-72 h-auto drop-shadow-[0_0_30px_rgba(0,229,255,0.45)]"
      >
        <defs>
          {/* Wing Gradients */}
          <linearGradient id="crestTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe600" />
            <stop offset="50%" stopColor="#00e5ff" />
            <stop offset="100%" stopColor="#0066ff" />
          </linearGradient>
          <linearGradient id="crestMidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff0077" />
            <stop offset="100%" stopColor="#7700ff" />
          </linearGradient>
          <linearGradient id="horizonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="kBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff0055" />
            <stop offset="100%" stopColor="#ff3366" />
          </linearGradient>
        </defs>

        {/* Backing Shield Plaque */}
        <polygon
          points="160,10 275,55 245,155 160,178 75,155 45,55"
          fill="#0c1017"
          stroke="#00e5ff"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <polygon
          points="160,16 265,58 238,148 160,169 82,148 55,58"
          fill="#141824"
          stroke="#ff0077"
          strokeWidth="1.5"
          opacity="0.8"
        />

        {/* Top Racing Aerodynamic Wings / Speed Chevrons */}
        <g transform="translate(68, 26)">
          {/* Upper Wing Stripe */}
          <polygon
            points="0,15 35,0 145,0 185,15 150,15 35,15"
            fill="url(#crestTopGrad)"
          />
          {/* Middle Wing Stripe */}
          <polygon
            points="8,22 40,9 140,9 175,22 145,22 40,22"
            fill="url(#crestMidGrad)"
          />
          {/* Lower Wing Accent */}
          <polygon
            points="18,28 48,18 132,18 162,28 138,28 48,28"
            fill="#00e5ff"
          />
        </g>

        {/* "Apex" Bold Display Typography */}
        <g transform="translate(160, 102)" textAnchor="middle">
          <text
            x="0"
            y="0"
            fill="#0c1017"
            stroke="#000"
            strokeWidth="10"
            strokeLinejoin="miter"
            fontFamily="'Space Grotesk', sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="54"
            letterSpacing="-1"
          >
            Apex
          </text>
          <text
            x="0"
            y="0"
            fill="#ffffff"
            fontFamily="'Space Grotesk', sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="54"
            letterSpacing="-1"
          >
            Apex
          </text>
        </g>

        {/* "HORIZON" Banner Block */}
        <rect
          x="62"
          y="114"
          width="150"
          height="24"
          rx="4"
          fill="#06080e"
          stroke="#f59e0b"
          strokeWidth="1.5"
        />
        <text
          x="137"
          y="131"
          textAnchor="middle"
          fill="url(#horizonGrad)"
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontWeight="900"
          fontSize="16"
          letterSpacing="4"
        >
          HORIZON
        </text>

        {/* "4K" Red Accent Plaque */}
        <g transform="translate(216, 114)">
          <rect
            x="0"
            y="0"
            width="42"
            height="24"
            rx="4"
            fill="url(#kBadgeGrad)"
            stroke="#ffffff"
            strokeWidth="1"
          />
          <text
            x="21"
            y="17"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="'Space Grotesk', sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="15"
          >
            4K
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Scene 0: Senna Studio Showcase Vector Art
 */
function SennaStudioVector({ primaryColor = '#94a3b8', glowColor = '#00e5ff' }: { primaryColor?: string; glowColor?: string }) {
  return (
    <svg viewBox="0 0 400 240" className="w-full h-auto drop-shadow-[0_25px_45px_rgba(0,0,0,0.95)]">
      <defs>
        <linearGradient id="bodySilverGrad" x1="0%" y1="0%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="35%" stopColor={primaryColor} />
          <stop offset="70%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="headlightGlow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="50%" stopColor="#67e8f9" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="wheelRimGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff0077" />
          <stop offset="100%" stopColor={glowColor} />
        </linearGradient>
        <linearGradient id="floorReflection" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={glowColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {/* Ground Shadow & Floor Reflection */}
      <ellipse cx="200" cy="195" rx="160" ry="25" fill="#000000" opacity="0.85" />
      <ellipse cx="200" cy="205" rx="130" ry="12" fill="url(#floorReflection)" />

      {/* Rear High-Mount GT Wing */}
      <path d="M 60,65 L 140,55 L 260,55 L 340,65 L 325,75 L 75,75 Z" fill="#0f172a" stroke={glowColor} strokeWidth="1.2" />
      <rect x="120" y="70" width="8" height="40" fill="#1e293b" />
      <rect x="272" y="70" width="8" height="40" fill="#1e293b" />

      {/* Main Carbon Monocoque & Cabin Greenhouse */}
      <path
        d="M 110,115 Q 150,70 200,68 Q 250,70 290,115 Z"
        fill="#0f172a"
        stroke="#334155"
        strokeWidth="2"
      />
      {/* Windshield Glass with Cyan Tint Reflection */}
      <path
        d="M 125,112 Q 160,78 200,76 Q 240,78 275,112 Z"
        fill="#080e1a"
        stroke="#06b6d4"
        strokeWidth="1.5"
      />
      <path d="M 160,82 L 180,110 L 195,110 L 175,82 Z" fill="#67e8f9" opacity="0.3" />

      {/* Aggressive Front Supercar Hood with Dual Nostril Ducts */}
      <path
        d="M 80,140 Q 140,110 200,108 Q 260,110 320,140 L 345,160 Q 200,175 55,160 Z"
        fill="url(#bodySilverGrad)"
        stroke="#64748b"
        strokeWidth="1.5"
      />
      {/* Dual Hood Aero Vents */}
      <polygon points="150,118 175,118 165,135 140,135" fill="#090d16" stroke={glowColor} strokeWidth="1" />
      <polygon points="250,118 225,118 235,135 260,135" fill="#090d16" stroke={glowColor} strokeWidth="1" />

      {/* Front Splitter & Carbon Canards */}
      <path
        d="M 45,165 L 355,165 L 335,182 Q 200,186 65,182 Z"
        fill="#0b0f19"
        stroke="#ff0077"
        strokeWidth="1.5"
      />

      {/* Left Front Wheel & Neon Rim Highlight */}
      <g transform="translate(68, 142)">
        <ellipse cx="24" cy="30" rx="24" ry="28" fill="#05070a" stroke="#1e293b" strokeWidth="2" />
        <ellipse cx="24" cy="30" rx="16" ry="20" fill="#0f172a" stroke="url(#wheelRimGlow)" strokeWidth="2.5" />
        <circle cx="24" cy="30" r="6" fill={glowColor} />
      </g>

      {/* Right Front Wheel & Neon Rim Highlight */}
      <g transform="translate(284, 142)">
        <ellipse cx="24" cy="30" rx="24" ry="28" fill="#05070a" stroke="#1e293b" strokeWidth="2" />
        <ellipse cx="24" cy="30" rx="16" ry="20" fill="#0f172a" stroke="url(#wheelRimGlow)" strokeWidth="2.5" />
        <circle cx="24" cy="30" r="6" fill={glowColor} />
      </g>

      {/* Quad LED Headlight Blades (Left) */}
      <polygon points="95,142 145,136 135,148 90,148" fill="#ffffff" filter="drop-shadow(0 0 10px #00e5ff)" />
      <polygon points="100,149 130,149 122,156 95,154" fill="#67e8f9" />

      {/* Quad LED Headlight Blades (Right) */}
      <polygon points="305,142 255,136 265,148 310,148" fill="#ffffff" filter="drop-shadow(0 0 10px #00e5ff)" />
      <polygon points="300,149 270,149 278,156 305,154" fill="#67e8f9" />

      {/* Lower Grille & Center Logo Dot */}
      <polygon points="160,166 240,166 230,178 170,178" fill="#030407" />
      <circle cx="200" cy="148" r="4" fill={glowColor} />
    </svg>
  );
}

/**
 * Scene 2 (Tier 1): Rear Pursuit Drift Visual
 */
function RearDriftVisual() {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#070a10]">
      {/* City Street Night Grid */}
      <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]" />

      <svg viewBox="0 0 360 160" className="w-full h-full max-w-sm">
        {/* Road Surface with Perspective Lines */}
        <polygon points="40,160 320,160 210,80 150,80" fill="#0b0e14" />
        <line x1="180" y1="80" x2="180" y2="160" stroke="#f59e0b" strokeWidth="2" strokeDasharray="8 6" />

        {/* Drift Smoke Clouds */}
        <ellipse cx="90" cy="135" rx="35" ry="15" fill="#ffffff" opacity="0.25" filter="blur(6px)" />
        <ellipse cx="270" cy="135" rx="40" ry="18" fill="#ffffff" opacity="0.3" filter="blur(7px)" />

        {/* Rear Supercar Silhouette (Drifting Angle) */}
        <g transform="translate(110, 60) rotate(-4 70 40)">
          {/* Big Rear Wing */}
          <rect x="5" y="5" width="130" height="8" rx="2" fill="#0f172a" stroke="#00e5ff" strokeWidth="1" />
          <rect x="25" y="13" width="6" height="25" fill="#1e293b" />
          <rect x="109" y="13" width="6" height="25" fill="#1e293b" />

          {/* Rear Bumper & Diffuser */}
          <polygon points="15,35 125,35 135,75 5,75" fill="#1e293b" stroke="#334155" />
          <polygon points="10,72 130,72 120,85 20,85" fill="#090d16" stroke="#ff0055" strokeWidth="1" />

          {/* LED Taillight Strip (Horizontal Blades) */}
          <line x1="20" y1="42" x2="60" y2="42" stroke="#ff0033" strokeWidth="4" strokeLinecap="round" filter="drop-shadow(0 0 8px #ff0033)" />
          <line x1="80" y1="42" x2="120" y2="42" stroke="#ff0033" strokeWidth="4" strokeLinecap="round" filter="drop-shadow(0 0 8px #ff0033)" />

          {/* Dual Exhaust Tips with Cyan Flame */}
          <circle cx="63" cy="62" r="5" fill="#090d16" stroke="#00e5ff" strokeWidth="1.5" />
          <circle cx="77" cy="62" r="5" fill="#090d16" stroke="#00e5ff" strokeWidth="1.5" />
          <polygon points="63,62 58,72 68,72" fill="#00f0ff" opacity="0.85" filter="blur(1px)" />
          <polygon points="77,62 72,72 82,72" fill="#00f0ff" opacity="0.85" filter="blur(1px)" />

          {/* Wide Rear Tires */}
          <rect x="-2" y="45" width="14" height="32" rx="4" fill="#05070a" />
          <rect x="128" y="45" width="14" height="32" rx="4" fill="#05070a" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Scene 2 (Tier 2): Side Profile Drift Visual
 */
function SideDriftVisual({ carColor = '#334155' }: { carColor?: string }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#06080d]">
      <svg viewBox="0 0 360 160" className="w-full h-full max-w-sm">
        {/* Background Neon Storefronts */}
        <rect x="20" y="10" width="60" height="70" fill="#0d111b" stroke="#00e5ff" strokeWidth="0.8" opacity="0.5" />
        <rect x="100" y="15" width="80" height="65" fill="#0d111b" stroke="#ff0077" strokeWidth="0.8" opacity="0.5" />
        <rect x="200" y="5" width="90" height="75" fill="#0d111b" stroke="#ffe600" strokeWidth="0.8" opacity="0.4" />

        {/* Road Surface */}
        <rect x="0" y="110" width="360" height="50" fill="#0a0c12" />
        <line x1="0" y1="125" x2="360" y2="125" stroke="#334155" strokeWidth="1" strokeDasharray="12 10" />

        {/* Smoke Billowing from Rear Wheel */}
        <ellipse cx="110" cy="118" rx="45" ry="16" fill="#ffffff" opacity="0.3" filter="blur(6px)" />

        {/* Sleek Profile Supercar */}
        <g transform="translate(60, 68)">
          {/* Main Body Aero Contour */}
          <path
            d="M 10,40 Q 40,25 90,15 Q 140,12 180,28 L 225,40 L 210,48 L 5,48 Z"
            fill={carColor}
            stroke="#94a3b8"
            strokeWidth="1.5"
          />
          {/* Cockpit Window */}
          <path d="M 85,25 Q 120,16 150,26 Z" fill="#050810" stroke="#00e5ff" strokeWidth="1" />

          {/* High Rear Wing */}
          <path d="M 5,12 L 35,16 L 30,30 L 12,30 Z" fill="#0f172a" stroke="#ff0055" strokeWidth="1" />

          {/* Rear Wheel with Red Glowing Caliper */}
          <circle cx="50" cy="46" r="16" fill="#05070a" stroke="#1e293b" strokeWidth="2" />
          <circle cx="50" cy="46" r="10" fill="#0f172a" stroke="#00f0ff" strokeWidth="1.5" />
          <rect x="42" y="38" width="5" height="8" rx="1" fill="#ff0033" filter="drop-shadow(0 0 4px #ff0033)" />

          {/* Front Wheel with Counter-steer Lock */}
          <circle cx="185" cy="46" r="16" fill="#05070a" stroke="#1e293b" strokeWidth="2" />
          <circle cx="185" cy="46" r="10" fill="#0f172a" stroke="#00f0ff" strokeWidth="1.5" />
          <rect x="177" y="38" width="5" height="8" rx="1" fill="#ff0033" filter="drop-shadow(0 0 4px #ff0033)" />

          {/* Neon Underglow Streak */}
          <line x1="68" y1="50" x2="168" y2="50" stroke="#00f0ff" strokeWidth="3" filter="drop-shadow(0 0 8px #00f0ff)" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Scene 2 (Tier 3): City Pursuit Visual
 */
function CityPursuitVisual() {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#05060b]">
      <svg viewBox="0 0 360 160" className="w-full h-full max-w-sm">
        {/* Towering Cyber Skyscraper Silhouettes */}
        <polygon points="30,0 70,0 70,120 30,120" fill="#0a0e18" stroke="#1e293b" strokeWidth="1" />
        <polygon points="85,20 140,20 140,120 85,120" fill="#0d1320" stroke="#00e5ff" strokeWidth="0.8" opacity="0.6" />
        <polygon points="220,10 270,10 270,120 220,120" fill="#0d1320" stroke="#ff0077" strokeWidth="0.8" opacity="0.6" />
        <polygon points="280,0 340,0 340,120 280,120" fill="#0a0e18" stroke="#1e293b" strokeWidth="1" />

        {/* Neon Billboard */}
        <rect x="95" y="30" width="35" height="15" fill="#ff0055" opacity="0.7" rx="2" />

        {/* Curving City Highway */}
        <polygon points="120,160 280,160 210,110 170,110" fill="#0f1420" />
        <line x1="200" y1="160" x2="190" y2="110" stroke="#00e5ff" strokeWidth="1.5" strokeDasharray="6 4" />

        {/* Pursuing Car Speeding Away */}
        <g transform="translate(170, 115) scale(0.65)">
          <rect x="0" y="0" width="60" height="28" rx="4" fill="#334155" />
          <line x1="5" y1="18" x2="25" y2="18" stroke="#ff0033" strokeWidth="3" />
          <line x1="35" y1="18" x2="55" y2="18" stroke="#ff0033" strokeWidth="3" />
          <polygon points="20,28 15,38 25,38" fill="#00f0ff" opacity="0.8" />
          <polygon points="40,28 35,38 45,38" fill="#00f0ff" opacity="0.8" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Scene 3 (Tier 1): Daylight Drift Visual ("High-Noon Sunshine")
 */
function DaylightDriftVisual() {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-sky-400 via-sky-300 to-sky-200">
      <svg viewBox="0 0 360 160" className="w-full h-full max-w-sm">
        {/* Sun Flare */}
        <circle cx="80" cy="30" r="22" fill="#fffbeb" filter="drop-shadow(0 0 20px #fef08a)" />
        <circle cx="80" cy="30" r="14" fill="#ffffff" />

        {/* Coastal Highway & Palm Tree Silhouettes */}
        <rect x="0" y="100" width="360" height="60" fill="#334155" />
        <line x1="0" y1="125" x2="360" y2="125" stroke="#ffffff" strokeWidth="2" strokeDasharray="14 10" />

        {/* Supercar Drifting in Bright Sun */}
        <g transform="translate(130, 85)">
          <path d="M 0,25 Q 30,12 80,10 Q 120,12 140,25 L 130,35 L -10,35 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
          <path d="M 40,16 Q 70,12 95,16 Z" fill="#0284c7" opacity="0.7" />
          {/* Tires */}
          <circle cx="15" cy="34" r="12" fill="#0f172a" />
          <circle cx="115" cy="34" r="12" fill="#0f172a" />
          {/* Sun Glare on Windshield */}
          <polygon points="50,14 65,14 60,22 45,22" fill="#ffffff" opacity="0.8" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Scene 3 (Tier 2): Sunset Drift Visual ("Neo Golden Hour")
 */
function SunsetDriftVisual() {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-amber-600 via-orange-500 to-rose-700">
      <svg viewBox="0 0 360 160" className="w-full h-full max-w-sm">
        {/* Golden Sun on Horizon */}
        <circle cx="280" cy="70" r="32" fill="#fef08a" opacity="0.8" filter="blur(4px)" />

        {/* City Skyline at Sunset */}
        <polygon points="20,40 50,40 50,105 20,105" fill="#451a03" />
        <polygon points="65,30 110,30 110,105 65,105" fill="#451a03" />
        <polygon points="120,50 160,50 160,105 120,105" fill="#451a03" />

        {/* Asphalt Road */}
        <rect x="0" y="105" width="360" height="55" fill="#1c1917" />
        <line x1="0" y1="128" x2="360" y2="128" stroke="#fbbf24" strokeWidth="2" strokeDasharray="12 10" />

        {/* Supercar with Amber Bodywork Reflections */}
        <g transform="translate(100, 88)">
          <path d="M 0,26 Q 35,10 90,8 Q 130,10 150,26 L 140,36 L -10,36 Z" fill="#d97706" stroke="#fbbf24" strokeWidth="1" />
          <path d="M 45,16 Q 80,11 105,16 Z" fill="#292524" />
          <circle cx="20" cy="35" r="12" fill="#0c0a09" stroke="#78350f" strokeWidth="1" />
          <circle cx="120" cy="35" r="12" fill="#0c0a09" stroke="#78350f" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Scene 3 (Tier 3): Midnight Drift Visual ("Dynamic Time-of-Day")
 */
function MidnightDriftVisual() {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#030509]">
      <svg viewBox="0 0 360 160" className="w-full h-full max-w-sm">
        {/* Neon City Avenue */}
        <rect x="0" y="95" width="360" height="65" fill="#090d16" />
        <line x1="0" y1="122" x2="360" y2="122" stroke="#00f0ff" strokeWidth="1.5" strokeDasharray="10 8" />

        {/* Supercar Night Drift */}
        <g transform="translate(160, 84)">
          <path d="M 0,22 Q 30,10 75,9 Q 110,10 125,22 L 115,32 L -10,32 Z" fill="#0f172a" stroke="#00e5ff" strokeWidth="1.5" />
          <line x1="-5" y1="20" x2="15" y2="20" stroke="#ff0033" strokeWidth="3" filter="drop-shadow(0 0 8px #ff0033)" />
          <circle cx="15" cy="31" r="11" fill="#020617" stroke="#ff0077" strokeWidth="1.5" />
          <circle cx="95" cy="31" r="11" fill="#020617" stroke="#00f0ff" strokeWidth="1.5" />
          <line x1="15" y1="35" x2="95" y2="35" stroke="#00f0ff" strokeWidth="2.5" filter="drop-shadow(0 0 10px #00f0ff)" />
        </g>
      </svg>
    </div>
  );
}

/**
 * HUD Tactical Circular Radar Graphic (matching the overlay in video frame 00:07)
 */
function MiniRadarGraphic() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <defs>
        <radialGradient id="radarSweep" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.4" />
          <stop offset="70%" stopColor="#00e5ff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Radar Background & Rings */}
      <circle cx="50" cy="50" r="46" fill="#090d16" stroke="#00e5ff" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="32" fill="none" stroke="#00e5ff" strokeWidth="0.8" opacity="0.5" strokeDasharray="3 3" />
      <circle cx="50" cy="50" r="18" fill="none" stroke="#00e5ff" strokeWidth="0.8" opacity="0.3" />

      {/* Crosshair Axes */}
      <line x1="50" y1="6" x2="50" y2="94" stroke="#00e5ff" strokeWidth="0.8" opacity="0.4" />
      <line x1="6" y1="50" x2="94" y2="50" stroke="#00e5ff" strokeWidth="0.8" opacity="0.4" />

      {/* Road Grid Segments */}
      <path d="M 15,30 L 45,30 L 75,70 L 90,70" fill="none" stroke="#334155" strokeWidth="2" />
      <path d="M 30,85 L 30,50 L 70,50 L 70,15" fill="none" stroke="#334155" strokeWidth="2" />

      {/* Speed Trap & Ramp Pins */}
      <circle cx="65" cy="35" r="3" fill="#ff0055" filter="drop-shadow(0 0 6px #ff0055)" />
      <circle cx="28" cy="65" r="3" fill="#ffe600" filter="drop-shadow(0 0 6px #ffe600)" />

      {/* Player Vehicle Triangle Indicator */}
      <polygon points="50,42 56,56 50,53 44,56" fill="#00f0ff" stroke="#ffffff" strokeWidth="1" filter="drop-shadow(0 0 8px #00f0ff)" />

      {/* Rotating Sweep Arm */}
      <circle cx="50" cy="50" r="46" fill="url(#radarSweep)" />
    </svg>
  );
}

/**
 * Scene 4: Warp Speed Streaks Animation
 */
function WarpSpeedStreaks() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Dynamic Motion Blur Speed Streaks */}
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="absolute h-0.5 rounded-full animate-pulse"
          style={{
            top: `${(i * 5.5) % 100}%`,
            left: `${(i * 11) % 40}%`,
            width: `${140 + ((i * 35) % 180)}px`,
            background:
              i % 3 === 0
                ? 'linear-gradient(90deg, transparent, #00f0ff, transparent)'
                : i % 3 === 1
                ? 'linear-gradient(90deg, transparent, #ff0077, transparent)'
                : 'linear-gradient(90deg, transparent, #ffe600, transparent)',
            opacity: 0.75,
            transform: `rotate(${-14 + ((i * 4) % 28)}deg)`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Scene 4: Diagonal Warp Speed Supercar
 */
function SennaWarpSpeedCar({ primaryColor = '#334155' }: { primaryColor?: string }) {
  return (
    <svg viewBox="0 0 360 180" className="w-full h-auto drop-shadow-[0_0_50px_rgba(0,229,255,0.7)]">
      {/* High-Speed Light Trails Behind Car */}
      <line x1="20" y1="90" x2="160" y2="105" stroke="#ff0055" strokeWidth="4.5" strokeLinecap="round" filter="drop-shadow(0 0 12px #ff0055)" />
      <line x1="40" y1="120" x2="180" y2="135" stroke="#00f0ff" strokeWidth="4.5" strokeLinecap="round" filter="drop-shadow(0 0 12px #00f0ff)" />

      {/* Angled High-Velocity Hypercar */}
      <g transform="translate(130, 60) rotate(-8 100 40)">
        <polygon points="10,40 180,20 220,55 30,75" fill={primaryColor} stroke="#00e5ff" strokeWidth="1.5" />
        <polygon points="50,34 130,26 150,42 60,48" fill="#0f172a" stroke="#ffffff" strokeWidth="1" />
        {/* Massive Rear Wing */}
        <polygon points="0,20 50,15 45,35 0,40" fill="#090d16" stroke="#ff0077" strokeWidth="1.5" />
        {/* Wheels */}
        <circle cx="55" cy="65" r="18" fill="#05070a" stroke="#00f0ff" strokeWidth="2.5" />
        <circle cx="180" cy="52" r="16" fill="#05070a" stroke="#ff0077" strokeWidth="2.5" />
        {/* Headlight Flare */}
        <polygon points="210,48 270,40 250,60" fill="#67e8f9" opacity="0.85" filter="blur(2px)" />
      </g>
    </svg>
  );
}
