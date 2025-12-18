import React, { useState } from 'react';
import { ArrowLeft, Wand2, Video, Film, CheckCircle, Youtube, Sparkles } from 'lucide-react';
import { Button } from '../components/Button';
import { Input, TextArea } from '../components/Input';
import { generateVideo, generateMarketQuestion, checkApiKey, promptApiKey } from '../services/geminiService';
import { Market, GenerationStatus } from '../types';
import { VideoPlayer } from '../components/VideoPlayer';
import clsx from 'clsx';

interface CreatorViewProps {
  onBack: () => void;
  onPublish: (market: Market) => void;
}

// Helper to extract YouTube ID
const getYoutubeId = (url: string) => {
  if (!url) return null;
  // Regex covers: standard watch, shortened youtu.be, embed, and shorts
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export const CreatorView: React.FC<CreatorViewProps> = ({ onBack, onPublish }) => {
  const [sourceType, setSourceType] = useState<'veo' | 'youtube'>('veo');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  
  // Veo State
  const [setupPrompt, setSetupPrompt] = useState('');
  const [outcomePrompt, setOutcomePrompt] = useState('');
  const [setupVideoUrl, setSetupVideoUrl] = useState<string | null>(null);
  const [outcomeVideoUrl, setOutcomeVideoUrl] = useState<string | null>(null);
  
  // YouTube State
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubeId, setYoutubeId] = useState<string | null>(null);
  const [cliffhangerTime, setCliffhangerTime] = useState<string>('10');
  
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  
  // Market Data
  const [question, setQuestion] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');

  const handleYoutubeUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setYoutubeUrl(url);
    const id = getYoutubeId(url);
    setYoutubeId(id);
  };

  const handleGenerateSetup = async () => {
    try {
      if (sourceType === 'veo') {
        const hasKey = await checkApiKey();
        if (!hasKey) {
          await promptApiKey();
        }

        setStatus(GenerationStatus.GENERATING_SETUP);
        const url = await generateVideo(setupPrompt);
        setSetupVideoUrl(url);
        
        const suggestion = await generateMarketQuestion(setupPrompt);
        setQuestion(suggestion.question);
        setOptionA(suggestion.optionA);
        setOptionB(suggestion.optionB);

        setStatus(GenerationStatus.IDLE);
        setStep(2);
      } else {
        // For YouTube, we just move to next step but generate question based on description
        if (!youtubeId) return;
        setStatus(GenerationStatus.GENERATING_SETUP);
        const suggestion = await generateMarketQuestion(setupPrompt); // Using setupPrompt as "Description" for YT
        setQuestion(suggestion.question);
        setOptionA(suggestion.optionA);
        setOptionB(suggestion.optionB);
        setStatus(GenerationStatus.IDLE);
        setStep(2);
      }
    } catch (e) {
      console.error(e);
      alert("Failed to process. " + (e as Error).message);
      setStatus(GenerationStatus.ERROR);
    }
  };

  const handleGenerateOutcome = async () => {
    try {
      if (sourceType === 'veo') {
        setStatus(GenerationStatus.GENERATING_OUTCOME);
        const fullPrompt = `${setupPrompt}. ${outcomePrompt}`;
        const url = await generateVideo(fullPrompt);
        setOutcomeVideoUrl(url);
      }
      // For YouTube, we don't generate video, just store the text description
      setStatus(GenerationStatus.IDLE);
      setStep(3);
    } catch (e) {
      console.error(e);
      alert("Failed to generate outcome video.");
      setStatus(GenerationStatus.ERROR);
    }
  };

  const handlePublish = () => {
    if (sourceType === 'veo' && !setupVideoUrl) return;
    if (sourceType === 'youtube' && !youtubeId) return;

    const newMarket: Market = {
      id: Date.now().toString(),
      question,
      optionA,
      optionB,
      videoSource: sourceType,
      setupVideoUrl: setupVideoUrl,
      outcomeVideoUrl: outcomeVideoUrl,
      youtubeVideoId: youtubeId || undefined,
      youtubeCliffhangerTime: sourceType === 'youtube' ? parseInt(cliffhangerTime) : undefined,
      outcomeDescription: outcomePrompt || "Outcome revealed!",
      createdAt: Date.now(),
      expiresAt: Date.now() + 1000 * 60 * 60,
      totalPool: 0,
      status: 'open'
    };
    onPublish(newMarket);
  };

  // Safe parsing for cliffhanger time
  const getCliffhangerTimeInt = () => {
      const val = parseInt(cliffhangerTime);
      return (isNaN(val) || val < 1) ? 10 : val;
  };

  return (
    <div className="min-h-screen bg-background p-4 pb-20">
      <header className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full text-white/70">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Create Market</h1>
      </header>

      {/* Source Toggle */}
      {step === 1 && (
        <div className="flex p-1 bg-surface rounded-xl border border-white/10 mb-6">
          <button 
            onClick={() => setSourceType('veo')}
            className={clsx(
              "flex-1 py-2 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all",
              sourceType === 'veo' ? "bg-white/10 text-white shadow-sm" : "text-white/50 hover:text-white"
            )}
          >
            <Sparkles size={16} /> AI Gen (Veo)
          </button>
          <button 
            onClick={() => setSourceType('youtube')}
             className={clsx(
              "flex-1 py-2 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all",
              sourceType === 'youtube' ? "bg-[#FF0000]/20 text-red-500 shadow-sm" : "text-white/50 hover:text-white"
            )}
          >
            <Youtube size={16} /> YouTube
          </button>
        </div>
      )}

      {/* Step 1: Content Input */}
      {step === 1 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-surface p-6 rounded-2xl border border-white/5 space-y-4">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Film size={24} />
              <h2 className="text-lg font-semibold">{sourceType === 'veo' ? "The Cliffhanger" : "Video Source"}</h2>
            </div>
            
            {sourceType === 'veo' ? (
              <>
                <p className="text-sm text-white/60">
                  Describe the initial scene. This is what users will see while betting.
                </p>
                <TextArea 
                  placeholder="E.g. A gymnast performing a triple backflip, mid-air..."
                  value={setupPrompt}
                  onChange={(e) => setSetupPrompt(e.target.value)}
                  rows={4}
                />
              </>
            ) : (
              <>
                 <Input 
                  label="YouTube URL"
                  placeholder="https://youtube.com/watch?v=..."
                  value={youtubeUrl}
                  onChange={handleYoutubeUrlChange}
                 />
                 
                 {youtubeId && (
                   <div className="space-y-4 pt-2">
                     <div className="aspect-video rounded-xl overflow-hidden border border-white/10 bg-black">
                        <VideoPlayer 
                          videoSource="youtube" 
                          youtubeId={youtubeId} 
                          startTime={0} 
                          endTime={getCliffhangerTimeInt()}
                          muted={true}
                        />
                     </div>
                     <Input 
                      type="number"
                      label="Stop at (seconds)"
                      value={cliffhangerTime}
                      min="1"
                      onChange={(e) => setCliffhangerTime(e.target.value)}
                      placeholder="e.g. 15"
                     />
                     <TextArea 
                      label="Video Description (for AI Question Gen)"
                      placeholder="Describe what is happening in the video..."
                      value={setupPrompt}
                      onChange={(e) => setSetupPrompt(e.target.value)}
                      rows={2}
                    />
                   </div>
                 )}
              </>
            )}

            <Button 
              className="w-full" 
              onClick={handleGenerateSetup}
              isLoading={status === GenerationStatus.GENERATING_SETUP}
              disabled={!setupPrompt || (sourceType === 'youtube' && !youtubeId)}
            >
              {sourceType === 'veo' ? "Generate Setup Video" : "Generate Market Draft"}
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Define Market & Outcome */}
      {step === 2 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {sourceType === 'veo' && setupVideoUrl && (
            <div className="aspect-[9/16] w-2/3 mx-auto rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-black">
              <VideoPlayer src={setupVideoUrl} videoSource="veo" />
            </div>
          )}
          {sourceType === 'youtube' && youtubeId && (
            <div className="aspect-video w-full mx-auto rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-black">
               <VideoPlayer 
                  videoSource="youtube" 
                  youtubeId={youtubeId} 
                  startTime={0}
                  endTime={getCliffhangerTimeInt()}
                />
            </div>
          )}
          
          <div className="bg-surface p-6 rounded-2xl border border-white/5 space-y-4">
             <div className="flex items-center gap-3 text-accent mb-2">
              <Wand2 size={24} />
              <h2 className="text-lg font-semibold">The Question</h2>
            </div>
            <Input 
              label="Question" 
              value={question} 
              onChange={(e) => setQuestion(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Option A (Green)" 
                value={optionA} 
                onChange={(e) => setOptionA(e.target.value)}
                className="text-success"
              />
              <Input 
                label="Option B (Red)" 
                value={optionB} 
                onChange={(e) => setOptionB(e.target.value)}
                className="text-danger"
              />
            </div>
          </div>

          <div className="bg-surface p-6 rounded-2xl border border-white/5 space-y-4">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Video size={24} />
              <h2 className="text-lg font-semibold">The Reveal</h2>
            </div>
            <p className="text-sm text-white/60">
              Describe how it ends.
            </p>
            <TextArea 
              placeholder="E.g. She lands perfectly on the mat."
              value={outcomePrompt}
              onChange={(e) => setOutcomePrompt(e.target.value)}
            />
            
            {sourceType === 'veo' ? (
              <>
                <Button 
                  className="w-full"
                  variant="secondary"
                  onClick={handleGenerateOutcome}
                  isLoading={status === GenerationStatus.GENERATING_OUTCOME}
                  disabled={!outcomePrompt}
                >
                  Generate Outcome & Next
                </Button>
                <Button 
                  className="w-full mt-2"
                  variant="ghost"
                  onClick={() => setStep(3)} 
                >
                  Skip (Text Reveal Only)
                </Button>
              </>
            ) : (
               <Button 
                  className="w-full"
                  variant="primary"
                  onClick={() => setStep(3)}
                  disabled={!outcomePrompt}
                >
                  Next
                </Button>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Review & Publish */}
      {step === 3 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <p className="text-xs text-center text-white/50">Setup</p>
                <div className={clsx("rounded-xl overflow-hidden border border-white/10 bg-black", sourceType === 'veo' ? "aspect-[9/16]" : "aspect-video")}>
                   <VideoPlayer 
                      src={setupVideoUrl} 
                      videoSource={sourceType}
                      youtubeId={youtubeId || undefined}
                      startTime={0}
                      endTime={sourceType === 'youtube' ? getCliffhangerTimeInt() : undefined}
                      muted
                   />
                </div>
             </div>
             
             <div className="space-y-2">
                <p className="text-xs text-center text-white/50">Reveal</p>
                {outcomeVideoUrl ? (
                   <div className="aspect-[9/16] rounded-xl overflow-hidden border border-white/10 bg-black">
                     <VideoPlayer src={outcomeVideoUrl} videoSource="veo" muted />
                   </div>
                ) : sourceType === 'youtube' ? (
                   <div className="aspect-video rounded-xl overflow-hidden border border-white/10 bg-black">
                      <VideoPlayer 
                        videoSource="youtube"
                        youtubeId={youtubeId || undefined}
                        startTime={getCliffhangerTimeInt()}
                        muted
                      />
                   </div>
                ) : (
                   <div className="aspect-[9/16] rounded-xl bg-white/5 flex items-center justify-center border border-white/10 p-4">
                     <p className="text-sm text-center text-white/50">Text Only</p>
                   </div>
                )}
             </div>
          </div>

          <div className="bg-surface p-6 rounded-2xl border border-white/5 space-y-4">
            <h3 className="text-lg font-bold text-center">{question}</h3>
            <div className="flex justify-between font-medium">
                <span className="text-success">{optionA}</span>
                <span className="text-danger">{optionB}</span>
            </div>
             <p className="text-sm text-white/50 text-center border-t border-white/5 pt-4">
               Reveal: <span className="text-white">{outcomePrompt}</span>
             </p>
          </div>

          <Button 
            className="w-full"
            size="lg"
            onClick={handlePublish}
          >
            <CheckCircle className="mr-2" /> Publish Market
          </Button>
        </div>
      )}
    </div>
  );
};