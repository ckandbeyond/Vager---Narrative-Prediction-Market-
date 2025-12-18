import React, { useState, useEffect } from 'react';
import { Plus, TrendingUp, Wallet } from 'lucide-react';
import { Market, ViewState } from './types';
import { CreatorView } from './views/CreatorView';
import { MarketView } from './views/MarketView';
import { Button } from './components/Button';
import { VideoPlayer } from './components/VideoPlayer';

// Mock initial data
const DEMO_MARKET: Market = {
  id: 'demo-1',
  question: "Will the robot land the skateboard trick?",
  optionA: "Yes, clean landing",
  optionB: "No, crash",
  videoSource: 'veo',
  setupVideoUrl: null, 
  outcomeVideoUrl: null,
  outcomeDescription: "The robot lands it but loses balance slightly.",
  createdAt: Date.now(),
  expiresAt: Date.now() + 100000,
  totalPool: 15420,
  status: 'open'
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('home');
  const [markets, setMarkets] = useState<Market[]>([]);
  const [activeMarket, setActiveMarket] = useState<Market | null>(null);

  const handlePublish = (market: Market) => {
    setMarkets([market, ...markets]);
    setView('home');
  };

  const handleSelectMarket = (market: Market) => {
    setActiveMarket(market);
    setView('market');
  };

  const handleBack = () => {
    setView('home');
    setActiveMarket(null);
  };

  return (
    <div className="min-h-screen bg-background text-white font-sans max-w-md mx-auto relative shadow-2xl overflow-hidden border-x border-white/5">
      
      {/* Home View */}
      {view === 'home' && (
        <>
          <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-white/5 p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-tr from-primary to-accent rounded-lg flex items-center justify-center font-bold text-white">
                    V
                </div>
                <span className="font-bold text-lg tracking-tight">Vager</span>
            </div>
            <div className="flex items-center gap-3">
                 <div className="flex items-center gap-1 bg-surface rounded-full px-3 py-1.5 border border-white/5 text-sm font-medium">
                    <Wallet size={14} className="text-primary" />
                    <span>$1,240</span>
                 </div>
                 <button className="w-8 h-8 bg-surface rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
                    <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10">
                        <img src="https://picsum.photos/100/100" alt="Avatar" />
                    </div>
                 </button>
            </div>
          </header>

          <main className="p-4 pb-24 space-y-6">
            
            {/* Trending Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 to-purple-900 p-6 border border-white/10">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <TrendingUp size={100} />
                </div>
                <h2 className="text-2xl font-bold mb-1">Trending Now</h2>
                <p className="text-white/70 text-sm mb-4">Top viral prediction markets expiring soon.</p>
                <div className="flex gap-2">
                    <div className="bg-white/10 backdrop-blur-md rounded-lg px-3 py-1 text-xs font-mono">#RobotFail</div>
                    <div className="bg-white/10 backdrop-blur-md rounded-lg px-3 py-1 text-xs font-mono">#CatJump</div>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                     <h3 className="font-bold text-lg">Live Markets</h3>
                     <span className="text-xs text-white/50">Pull to refresh</span>
                </div>

                {markets.length === 0 && (
                    <div className="text-center py-10 bg-surface rounded-2xl border border-dashed border-white/10">
                        <p className="text-white/40 mb-2">No markets yet.</p>
                        <p className="text-sm text-white/60">Be the first to create one!</p>
                    </div>
                )}

                {markets.map((market) => (
                    <div 
                        key={market.id} 
                        onClick={() => handleSelectMarket(market)}
                        className="group bg-surface rounded-2xl p-3 border border-white/5 hover:border-white/20 transition-all cursor-pointer active:scale-[0.98]"
                    >
                        <div className="flex gap-3">
                            <div className="w-24 aspect-[9/16] bg-black rounded-lg overflow-hidden relative">
                                {market.videoSource === 'veo' && market.setupVideoUrl ? (
                                    <VideoPlayer src={market.setupVideoUrl} autoPlay={false} className="opacity-80" />
                                ) : market.videoSource === 'youtube' && market.youtubeVideoId ? (
                                    <img 
                                      src={`https://img.youtube.com/vi/${market.youtubeVideoId}/0.jpg`} 
                                      className="w-full h-full object-cover opacity-80"
                                      alt="Thumbnail"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-white/5 flex items-center justify-center">
                                        <div className="w-6 h-6 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 flex flex-col justify-between py-1">
                                <div>
                                    <h4 className="font-bold line-clamp-2 leading-tight mb-2">{market.question}</h4>
                                    <div className="flex gap-2 text-xs font-medium">
                                        <span className="text-success bg-success/10 px-2 py-0.5 rounded">{market.optionA}</span>
                                        <span className="text-danger bg-danger/10 px-2 py-0.5 rounded">{market.optionB}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between text-xs text-white/40 mt-3">
                                    <span>${market.totalPool.toLocaleString()} Vol</span>
                                    <span>Ends in 10m</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
          </main>

          {/* Floating Action Button */}
          <div className="fixed bottom-6 right-6 z-30">
             <Button 
                onClick={() => setView('creator')}
                className="w-14 h-14 !rounded-full !p-0 shadow-[0_0_30px_rgba(59,130,246,0.5)]"
                variant="primary"
             >
                <Plus size={28} />
             </Button>
          </div>
        </>
      )}

      {/* Creator View */}
      {view === 'creator' && (
        <CreatorView onBack={handleBack} onPublish={handlePublish} />
      )}

      {/* Market/Fan View */}
      {view === 'market' && activeMarket && (
        <MarketView market={activeMarket} onBack={handleBack} />
      )}
    </div>
  );
};

export default App;