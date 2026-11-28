import React, { useState, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { weddingAudio } from '../utils/audioPlayer';

export default function EnvelopeOpening({ onOpened }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoStarted, setVideoStarted] = useState(false);
  const videoRef = useRef(null);
  const hasTriggeredOpen = useRef(false);

  const triggerOpen = () => {
    if (hasTriggeredOpen.current) return;
    hasTriggeredOpen.current = true;
    if (onOpened) {
      onOpened();
    }
  };

  const handleStartOpen = () => {
    if (isPlaying) return;
    setIsPlaying(true);

    // Start audio
    try {
      weddingAudio.play();
    } catch (e) {
      console.log('Audio playback notice:', e);
    }

    // Sparkle burst
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.51, x: 0.5 },
      colors: ['#e5c37e', '#ffd787', '#b8860b', '#7c1822', '#f9f5ec'],
      disableForReducedMotion: true,
      shapes: ['circle'],
    });

    // Start video playback immediately in direct response to user gesture
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.log('Video play error:', err);
          triggerOpen();
        });
      }
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const { currentTime, duration } = videoRef.current;
    if (!duration || isNaN(duration)) return;

    if (currentTime > 0.05 && !videoStarted) {
      setVideoStarted(true);
    }

    // Transition directly to the main card as video reaches completion
    if (duration - currentTime <= 0.15) {
      triggerOpen();
    }
  };

  const handleVideoEnded = () => {
    triggerOpen();
  };

  const handleSkip = (e) => {
    e.stopPropagation();
    triggerOpen();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-radial from-[#382d27] via-[#201a17] to-[#120f0d] p-0 overflow-hidden select-none">
      {/* Background ambient glowing orbs */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-amber-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-[350px] h-[350px] rounded-full bg-rose-500/10 blur-[100px] pointer-events-none" />

      {/* Main Container - Full height from top to bottom */}
      <div
        className="relative w-full max-w-[430px] h-[100dvh] h-screen shadow-[0_25px_65px_rgba(0,0,0,0.75)] overflow-hidden cursor-pointer group"
        onClick={!isPlaying ? handleStartOpen : undefined}
      >
        {/* Preloaded Video: Always mounted in DOM for zero-latency start */}
        <div className="relative w-full h-full bg-[#201a17] overflow-hidden">
          <video
            ref={videoRef}
            src="/cardopen.mp4"
            playsInline
            preload="auto"
            muted={false}
            onPlaying={() => setVideoStarted(true)}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            className="w-full h-full object-cover"
          />

          {/* Skip Option */}
          {isPlaying && (
            <button
              onClick={handleSkip}
              className="absolute top-4 right-4 z-20 flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white/90 text-xs font-montserrat transition-all cursor-pointer shadow-lg"
            >
              <span>Skip</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 1. STARTING CARD: Remains on top until video actually starts playing, eliminating any white screen flicker */}
        {!videoStarted && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            <img
              src="/startingcard.png"
              alt="Starting Card"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
            />
          </div>
        )}
      </div>
    </div>
  );
}
