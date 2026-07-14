import { useState } from 'react';
import { Home, Beer, Volume2, VolumeX, Sparkles } from 'lucide-react';
import BeerMugCanvas from './components/BeerMugCanvas';

// Synthesize high-quality custom audio effects on-the-fly using the Web Audio API
const playClinkSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    // High-pitched crystal glass tap ring
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1550, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(950, ctx.currentTime + 0.2);
    
    // Secondary overtone for richness
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(2200, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    
    osc.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc2.start();
    osc.stop(ctx.currentTime + 0.8);
    osc2.stop(ctx.currentTime + 0.8);
  } catch (e) {
    console.warn('Audio failed to play', e);
  }
};

const playBubblePop = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.06);
    
    gainNode.gain.setValueAtTime(0.03, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch (e) {
    console.warn('Audio failed to play', e);
  }
};

export default function App() {
  const [isMuted, setIsMuted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const handleMugClick = () => {
    if (!isMuted) {
      playClinkSound();
    }
  };

  const handleButtonHover = () => {
    if (!isMuted) {
      playBubblePop();
    }
  };

  const triggerMysterySplash = () => {
    if (!isMuted) {
      playClinkSound();
      // play a quick bubble sequence
      setTimeout(playBubblePop, 100);
      setTimeout(playBubblePop, 200);
      setTimeout(playBubblePop, 300);
    }
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2000);
  };

  return (
    <main 
      className="relative w-screen h-screen overflow-hidden bg-[#0c0908] flex items-center justify-center font-sans text-white select-none"
      id="root-container"
    >
      {/* 1. CINEMATIC BLURRED BACKGROUND */}
      <div 
        className="absolute inset-0 bg-cover bg-center filter brightness-[0.32] contrast-[1.08] blur-[6px] scale-105 pointer-events-none transition-all duration-700"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1572116469696-31de0f17cc34?q=80&w=1920&auto=format&fit=crop')`
        }}
        id="bg-image-blurred"
      />

      {/* 2. RADIAL VIGNETTE OVERLAY (Pixar depth-of-field effect) */}
      <div 
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(12,9,8,0.2)_0%,rgba(12,9,8,0.92)_100%)] z-1"
        id="bg-vignette"
      />

      {/* 3. RETRO BAR GLOWING NEON SIGN (Purity of HTML/CSS glow effects) */}
      <div 
        className="absolute right-12 md:right-20 top-12 md:top-20 flex flex-col items-center select-none font-sans font-bold leading-none uppercase tracking-[0.2em] text-center opacity-80 z-2"
        id="neon-sign-container"
      >
        <span className="text-rose-500 font-pacifico lowercase italic text-2xl md:text-3xl tracking-normal normal-case animate-neon-red mb-1">Good</span>
        <span className="text-cyan-400 font-bebas text-3xl md:text-4xl tracking-widest animate-neon-blue mb-1">People</span>
        <span className="text-rose-500 font-pacifico lowercase italic text-xl md:text-2xl tracking-normal normal-case animate-neon-red mb-1">Drink</span>
        <span className="text-amber-400 font-bebas text-4xl md:text-5xl tracking-widest animate-neon-gold">Beer</span>
      </div>

      {/* 4. CONTENT FRAME */}
      <div 
        className="relative w-full max-w-7xl mx-auto px-6 md:px-12 h-full flex flex-col md:flex-row items-center justify-between z-10 pointer-events-none"
        id="main-layout"
      >
        {/* LEFT SIDE: HUGE TYPOGRAPHY & CTA BUTTONS */}
        <section 
          className="w-full md:w-[48%] flex flex-col items-start text-left pointer-events-auto select-text md:pr-4 mt-16 md:mt-0"
          id="left-content-panel"
        >
          {/* Elegant script heading */}
          <span 
            className="font-pacifico text-amber-500 text-3xl md:text-4xl lg:text-5xl tracking-wide select-none filter drop-shadow-[0_2px_12px_rgba(245,166,35,0.25)] mb-1 md:mb-2 animate-[fadeIn_1s_ease-out]"
            id="heading-oops"
          >
            Oops!
          </span>

          {/* Huge structured 404 block with subtle radial texture */}
          <h1 
            className="font-bebas text-[8rem] sm:text-[10rem] md:text-[11rem] lg:text-[13rem] leading-none text-white font-black text-texture-404 select-none mb-2 md:mb-3 animate-[fadeIn_1.2s_ease-out]"
            id="text-404"
          >
            404
          </h1>

          {/* Subtitle */}
          <h2 
            className="font-bebas text-2xl sm:text-3xl lg:text-4xl tracking-[0.25em] text-white/95 mb-4 select-none animate-[fadeIn_1.4s_ease-out]"
            id="heading-not-found"
          >
            PAGE NOT FOUND
          </h2>

          {/* Description */}
          <p 
            className="font-sans text-gray-300 font-light text-sm sm:text-base leading-relaxed mb-8 max-w-md animate-[fadeIn_1.6s_ease-out]"
            id="description-paragraph"
          >
            Looks like this page took a wrong turn and ended up at the <span className="text-amber-500 font-semibold font-serif italic">wrong bar</span>.
          </p>

          {/* Buttons Group */}
          <div 
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto animate-[fadeIn_1.8s_ease-out]"
            id="actions-group"
          >
            <a 
              href="/"
              onMouseEnter={handleButtonHover}
              className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-semibold rounded-lg shadow-[0_4px_20px_rgba(245,166,35,0.35)] hover:shadow-[0_6px_25px_rgba(245,166,35,0.55)] transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 flex items-center justify-center gap-2.5 tracking-wide text-sm font-poppins"
              id="btn-back-home"
            >
              <Home size={16} />
              Back Home
            </a>

            <button 
              onClick={triggerMysterySplash}
              onMouseEnter={handleButtonHover}
              className="px-8 py-3.5 bg-neutral-900/50 hover:bg-neutral-800/80 border border-white/10 hover:border-amber-500/50 text-white font-medium rounded-lg hover:shadow-[0_4px_15px_rgba(255,255,255,0.04)] transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 flex items-center justify-center gap-2.5 tracking-wide text-sm font-poppins"
              id="btn-explore-menu"
            >
              <Beer size={16} className="text-amber-500" />
              Cheers! (Tap Me)
            </button>
          </div>
        </section>

        {/* MIDDLE AREA: CUTE HANDDRAWN CURSIVE TEXT & SVG ARROW */}
        <div 
          className="absolute left-[39%] top-[25%] hidden lg:flex flex-col items-center select-none rotate-[-6deg] animate-pulse pointer-events-none z-10"
          id="handwritten-bubble"
        >
          <span className="font-pacifico text-amber-400 text-xl drop-shadow-[0_2px_5px_rgba(0,0,0,0.6)]">Hey there!</span>
          <span className="font-pacifico text-amber-400/95 text-base drop-shadow-[0_2px_5px_rgba(0,0,0,0.6)] -mt-1.5">Where are you going?</span>
          <svg className="w-14 h-14 text-amber-400/80 mt-1 -rotate-[15deg]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </div>

        {/* RIGHT SIDE: INTERACTIVE 3D BEER MUG */}
        <section 
          className="w-full md:w-[48%] h-[55vh] md:h-[80vh] flex items-center justify-center pointer-events-auto relative mt-8 md:mt-0"
          onClick={handleMugClick}
          id="right-3d-panel"
        >
          {/* Subtle cursor instruction hover notice */}
          <div className="absolute top-2 sm:top-6 text-center text-white/40 text-xs tracking-widest uppercase pointer-events-none animate-pulse select-none bg-neutral-950/20 px-3 py-1.5 rounded-full border border-white/5 font-mono">
            Hover to Track Cursor • Tap Glass
          </div>
          
          <BeerMugCanvas />
        </section>
      </div>

      {/* AUDIO CONTROL BUTTON */}
      <button
        onClick={() => setIsMuted(!isMuted)}
        className="absolute bottom-6 left-6 p-3 rounded-full bg-neutral-900/50 border border-white/10 text-white/70 hover:text-white hover:bg-neutral-800/80 hover:border-white/20 transition-all duration-300 z-20 pointer-events-auto"
        title={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
        id="audio-toggle-button"
      >
        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>

      {/* MYSTERY CELEBRATORY CONFETTI SPLASH */}
      {showConfetti && (
        <div className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center bg-black/20 backdrop-blur-xs">
          <div className="flex flex-col items-center gap-4 p-8 bg-neutral-950/95 border border-amber-500/30 rounded-2xl shadow-[0_10px_50px_rgba(245,166,35,0.25)] max-w-sm text-center animate-[scaleUp_0.3s_ease-out]">
            <Sparkles size={36} className="text-amber-400 animate-bounce" />
            <h3 className="font-bebas text-3xl tracking-wide text-amber-400">Cheers Friend!</h3>
            <p className="font-sans text-gray-300 text-sm leading-relaxed">
              You found the secret tap! Rest a bit, take a cold sip, and find your way back when you are ready.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
