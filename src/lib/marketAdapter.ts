import { SAMPLE_PRICES } from '../data/crops.ts';
import type { CropKey, MarketReference } from '../types/mandi.ts';

export interface MarketOption {
  id: string;
  name: string;
  state: string;
}

export const SAMPLE_MARKETS: MarketOption[] = [
  { id: 'tn-koyambedu', name: 'Koyambedu Market, Chennai (Sample)', state: 'Tamil Nadu' },
  { id: 'tn-hosur', name: 'Hosur Mandi (Sample)', state: 'Tamil Nadu' },
  { id: 'tn-madurai', name: 'Madurai Central Market (Sample)', state: 'Tamil Nadu' }
];

const MARKET_MULTIPLIERS: Record<string, number> = {
  'tn-koyambedu': 1,
  'tn-hosur': 0.96,
  'tn-madurai': 1.02
};

export interface FreshnessStatus {
  isStale: boolean;
  ageDays: number;
  label: string;
}

export interface MarketDataAdapter {
  listMarkets: () => MarketOption[];
  getReferencePrice: (crop: CropKey, marketId?: string) => MarketReference;
}

const SAMPLE_REPORTED_DATE = '2026-11-30';

function roundToTen(value: number): number {
  return Math.round(value / 10) * 10;
}

export function checkFreshness(reportedAt: string, now: Date = new Date()): FreshnessStatus {
  const reported = new Date(reportedAt);
  if (Number.isNaN(reported.getTime())) {
    return { isStale: true, ageDays: Number.POSITIVE_INFINITY, label: 'Unknown date' };
  }
  const diffMs = Math.max(0, now.getTime() - reported.getTime());
  const ageDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const isStale = ageDays > 2;
  const label = ageDays === 0 ? 'Today' : ageDays === 1 ? '1 day ago' : `${ageDays} days ago`;
  return { isStale, ageDays, label };
}

/**
 * Sample market adapter preserving the exact illustrative baseline prices for the
 * default pilot market, structured so a live AGMARKNET adapter can drop in later.
 */
export const sampleMarketAdapter: MarketDataAdapter = {
  listMarkets: () => SAMPLE_MARKETS,
  getReferencePrice: (crop: CropKey, marketId = 'tn-koyambedu'): MarketReference => {
    const base = SAMPLE_PRICES[crop];
    const market = SAMPLE_MARKETS.find(m => m.id === marketId) ?? SAMPLE_MARKETS[0];
    const factor = MARKET_MULTIPLIERS[market.id] ?? 1;

    return {
      min: factor === 1 ? base.min : roundToTen(base.min * factor),
      modal: factor === 1 ? base.modal : roundToTen(base.modal * factor),
      max: factor === 1 ? base.max : roundToTen(base.max * factor),
      marketId: market.id,
      marketName: market.name,
      state: market.state,
      unit: 'quintal',
      reportedAt: SAMPLE_REPORTED_DATE,
      source: 'Illustrative sample data (not live AGMARKNET)',
      isSample: true
    };
  }
};
