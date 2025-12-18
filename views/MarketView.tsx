import React, { useState, useEffect } from 'react';
import { Market, UserBet } from '../types';
import { VideoPlayer } from '../components/VideoPlayer';
import { Button } from '../components/Button';
import { ArrowLeft, Clock, DollarSign, Trophy } from 'lucide-react';
import clsx from 'clsx';

interface MarketViewProps {
  market: Market;
  onBack: () => void;
  onResolve?: (id: string, outcome: 'A' | 'B') => void;
}

export const MarketView: React.FC<MarketViewProps> = ({ market, onBack, onResolve }) => {
  const [bet, setBet] = useState<UserBet | null>(null);
  const [showReveal, setShowReveal] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30); 
  const [hasEnded, setHasEnded] = useState(false);

  // Probability simulation
  const probA = 45; 
  const probB = 55;

  useEffect(() => {
    if (hasEnded) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setHasEnded(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [hasEnded]);

  const handleBet = (option: 'A' | 'B') => {
    if (hasEnded) return;
    setBet({
      marketId: market.id,
      option,
      amount: 10
    });
  };

  const isVeo = market.videoSource === 'veo';
  const currentVideo = (showReveal && market.outcomeVideoUrl) ? market.outcomeVideoUrl : (market.setupVideoUrl || '');
  
  // YouTube Props Logic
  const youtubeStartTime = showReveal ? (market.youtubeCliffhangerTime || 0) : 0;
  const youtubeEndTime = showReveal ? undefined : (market.youtubeCliffhangerTime || 10);

  return (
    <div className="h-screen w-full bg-black flex flex-col relative overflow-hidden">
      {/* Video Background */}
      <div className="absolute inset-0 z-0 flex items-center justify-center bg-black">
        {market.videoSource === 'veo' ? (
           currentVideo && (
            <VideoPlayer 
              src={currentVideo} 
              className="h-full w-full opacity-60" 
              loop={!showReveal} 
              muted={false}
              videoSource="veo"
            />
           )
        ) : (
           market.youtubeVideoId && (
            <VideoPlayer 
              youtubeId={market.youtubeVideoId}
              videoSource="youtube"
              className="h-full w-full opacity-60" 
              startTime={youtubeStartTime}
              endTime={youtubeEndTime}
              loop={!showReveal} 
              muted={false}
              key={showReveal ? 'reveal' : 'setup'} // Force re-mount to update iframe params cleanly
            />
           )
        )}
         <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90 pointer-events-none" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex justify-between items-center p-4">
        <button onClick={onBack} className="p-2 bg-black/20 backdrop-blur-md rounded-full text-white/90">
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center gap-2 px-3 py-1 bg-black/20 backdrop-blur-md rounded-full text-xs font-mono border border-white/5">
           <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
           LIVE
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 relative z-10 flex flex-col justify-end p-4 pb-8 gap-4">
        
        {/* Market Info Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-5 rounded-3xl shadow-2xl">
           <div className="flex items-center justify-between mb-3 text-sm text-white/60">
              <span className="flex items-center gap-1">
                 <DollarSign size={14} /> ${market.totalPool + (bet ? 10 : 0)} Pool
              </span>
              <span className={clsx("flex items-center gap-1 font-mono", hasEnded ? "text-red-400" : "text-primary")}>
                 <Clock size={14} /> {hasEnded ? "BETS CLOSED" : `00:${timeLeft.toString().padStart(2, '0')}`}
              </span>
           </div>

           <h2 className="text-xl font-bold leading-tight mb-6">{market.question}</h2>

           {!hasEnded ? (
             <div className="grid grid-cols-2 gap-3">
               <button 
                  onClick={() => handleBet('A')}
                  className={clsx(
                    "relative overflow-hidden p-4 rounded-2xl border transition-all active:scale-95 text-left group",
                    bet?.option === 'A' ? "bg-success/20 border-success" : "bg-white/5 border-white/10 hover:bg-white/10"
                  )}
               >
                  <div className="relative z-10">
                    <div className="text-xs text-white/50 mb-1">Option A</div>
                    <div className="font-bold text-success text-lg">{market.optionA}</div>
                    <div className="text-xs text-white/40 mt-1">{probA}% chance</div>
                  </div>
                  {/* Progress bar bg */}
                  <div className="absolute bottom-0 left-0 h-1 bg-success/30 w-[45%]" />
               </button>

               <button 
                  onClick={() => handleBet('B')}
                  className={clsx(
                    "relative overflow-hidden p-4 rounded-2xl border transition-all active:scale-95 text-left group",
                    bet?.option === 'B' ? "bg-danger/20 border-danger" : "bg-white/5 border-white/10 hover:bg-white/10"
                  )}
               >
                  <div className="relative z-10">
                    <div className="text-xs text-white/50 mb-1">Option B</div>
                    <div className="font-bold text-danger text-lg">{market.optionB}</div>
                    <div className="text-xs text-white/40 mt-1">{probB}% chance</div>
                  </div>
                  <div className="absolute bottom-0 left-0 h-1 bg-danger/30 w-[55%]" />
               </button>
             </div>
           ) : (
             <div className="space-y-4">
               {!showReveal ? (
                  <Button 
                    variant="glass" 
                    className="w-full h-14 text-lg font-bold animate-pulse-slow"
                    onClick={() => setShowReveal(true)}
                  >
                    Reveal Outcome
                  </Button>
               ) : (
                 <div className="text-center animate-in zoom-in duration-500">
                    <p className="text-sm text-white/50 uppercase tracking-widest mb-2">Outcome</p>
                    {(market.outcomeVideoUrl || market.videoSource === 'youtube') ? (
                         <div className="p-2 bg-black/40 rounded-xl mb-2 text-sm text-white/80 border border-white/10">
                            Watching Reveal Video...
                         </div>
                    ) : null}
                    <div className="text-2xl font-black bg-gradient-to-r from-yellow-200 to-yellow-500 bg-clip-text text-transparent p-4 border border-yellow-500/30 rounded-2xl bg-yellow-500/10 backdrop-blur-md">
                      {market.outcomeDescription}
                    </div>
                    {bet && (
                        <div className="mt-4 flex items-center justify-center gap-2 text-white/80">
                           <Trophy className="text-yellow-400" size={16} />
                           <span>You bet on {bet.option === 'A' ? market.optionA : market.optionB}</span>
                        </div>
                    )}
                 </div>
               )}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};