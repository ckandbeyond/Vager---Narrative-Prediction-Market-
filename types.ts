export interface Market {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  videoSource: 'veo' | 'youtube';
  setupVideoUrl: string | null;
  outcomeVideoUrl: string | null;
  youtubeVideoId?: string;
  youtubeCliffhangerTime?: number;
  outcomeDescription: string;
  createdAt: number;
  expiresAt: number;
  totalPool: number;
  status: 'open' | 'closed' | 'resolved';
  resolvedOutcome?: 'A' | 'B';
}

export interface UserBet {
  marketId: string;
  option: 'A' | 'B';
  amount: number;
}

export type ViewState = 'home' | 'creator' | 'market';

export enum GenerationStatus {
  IDLE = 'IDLE',
  GENERATING_SETUP = 'GENERATING_SETUP',
  GENERATING_OUTCOME = 'GENERATING_OUTCOME',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}