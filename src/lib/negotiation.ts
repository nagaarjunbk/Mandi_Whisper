import { TRANSLATIONS } from '../data/crops.ts';
import { checkFreshness, sampleMarketAdapter } from './marketAdapter.ts';
import type { ActiveDeal, CropKey, LangKey, MarketReference, Verdict } from '../types/mandi.ts';

export function formatMoney(amount: number): string {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

export function evaluateOfferFromMarket(
  market: Pick<MarketReference, 'min' | 'modal' | 'max'>,
  offer: number
): { verdict: Verdict; counter: number } {
  if (offer < market.min) {
    return { verdict: 'low', counter: Math.max(market.min, Math.round(market.modal)) };
  }
  if (offer < market.modal) {
    return { verdict: 'below', counter: Math.max(offer, market.modal) };
  }
  if (offer < market.max) {
    return { verdict: 'fair', counter: Math.max(offer, Math.round(market.modal * 1.03)) };
  }
  return { verdict: 'good', counter: offer };
}

export function evaluateOffer(
  crop: CropKey,
  offer: number,
  marketId?: string
): { verdict: Verdict; counter: number; market: MarketReference } {
  const market = sampleMarketAdapter.getReferencePrice(crop, marketId);
  const { verdict, counter } = evaluateOfferFromMarket(market, offer);
  return { verdict, counter, market };
}

export function buildAdviceText(
  verdict: Verdict,
  counter: number,
  lang: LangKey,
  previousOffer?: number,
  currentOffer?: number
): string {
  const t = TRANSLATIONS[lang];
  const advice =
    verdict === 'low'
      ? t.adviceLow
      : verdict === 'below'
        ? t.adviceBelow
        : verdict === 'fair'
          ? t.adviceFair
          : t.adviceGood;

  const improvedPrefix =
    previousOffer !== undefined && currentOffer !== undefined && currentOffer > previousOffer
      ? `${t.offerImprovedPrefix} `
      : '';

  if (verdict === 'good') {
    return lang === 'en' ? `${improvedPrefix}${advice}` : `${improvedPrefix}${t[verdict]}. ${advice}`;
  }
  if (lang === 'en') {
    return `${improvedPrefix}${advice} ${formatMoney(counter)} per ${t.unitLabel}.`;
  }
  return `${improvedPrefix}${t[verdict]}. ${advice} ${formatMoney(counter)} / ${t.unitLabel}.`;
}

export function createDeal(
  crop: CropKey,
  quantity: number,
  offer: number,
  marketId?: string
): ActiveDeal {
  const { verdict, counter, market } = evaluateOffer(crop, offer, marketId);
  const freshness = checkFreshness(market.reportedAt);

  return {
    crop,
    quantity,
    offer,
    initial: offer,
    current: offer,
    market,
    verdict,
    counter,
    freshnessWarning: freshness.isStale && !market.isSample ? freshness.label : undefined,
    stages: [
      {
        stage: 'Initial',
        offer,
        counter,
        verdict,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]
  };
}

export function appendFollowupOffer(deal: ActiveDeal, newOffer: number): ActiveDeal {
  const { verdict, counter } = evaluateOfferFromMarket(deal.market, newOffer);
  const nextCounter = Math.max(deal.market.min, newOffer, counter);
  return {
    ...deal,
    offer: newOffer,
    current: newOffer,
    verdict,
    counter: nextCounter,
    stages: [
      ...deal.stages,
      {
        stage: `Counter ${deal.stages.length}`,
        offer: newOffer,
        counter: nextCounter,
        verdict,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]
  };
}
