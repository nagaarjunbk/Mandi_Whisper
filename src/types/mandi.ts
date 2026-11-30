export type LanguageCode = 'en-IN' | 'ta-IN' | 'hi-IN';

export type LangKey = 'en' | 'ta' | 'hi';

export type CropKey = 'tomato' | 'onion' | 'potato' | 'paddy' | 'banana';

export type Verdict = 'low' | 'below' | 'fair' | 'good';

export type VoiceProvider = 'browser' | 'whisper' | 'unsupported';

export type VoiceState = 'idle' | 'listening' | 'transcribing' | 'error';

export interface PriceRange {
  min: number;
  modal: number;
  max: number;
}

export interface ParsedOffer {
  kind: 'offer' | 'followup' | 'greeting' | 'text';
  crop: CropKey | null;
  quantity: number | null;
  offer: number | null;
  unit: 'quintal' | 'kg' | null;
  needsUnitConfirmation: boolean;
  raw: string;
}

export interface NegotiationStage {
  stage: string;
  offer: number;
  counter: number;
  verdict: Verdict;
  timestamp: string;
}

export interface ActiveDeal {
  crop: CropKey;
  quantity: number;
  offer: number;
  initial: number;
  current: number;
  market: PriceRange;
  verdict: Verdict;
  counter: number;
  stages: NegotiationStage[];
}

export interface SaleRecord {
  crop: CropKey;
  quantity: number;
  initial: number;
  final: number;
  date: string;
  difference: number;
}
