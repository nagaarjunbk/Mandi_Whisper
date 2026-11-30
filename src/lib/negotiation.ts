import { SAMPLE_PRICES, TRANSLATIONS } from '../data/crops.ts';
import type { ActiveDeal, CropKey, LangKey, Verdict } from '../types/mandi.ts';

export function formatMoney(amount: number): string {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

export function evaluateOffer(crop: CropKey, offer: number): { verdict: Verdict; counter: number } {
  const market = SAMPLE_PRICES[crop];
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

export function buildAdviceText(verdict: Verdict, counter: number, lang: LangKey): string {
  const t = TRANSLATIONS[lang];
  const advice =
    verdict === 'low'
      ? t.adviceLow
      : verdict === 'below'
        ? t.adviceBelow
        : verdict === 'fair'
          ? t.adviceFair
          : t.adviceGood;

  if (verdict === 'good') {
    return lang === 'en' ? advice : `${t[verdict]}. ${advice}`;
  }
  if (lang === 'en') {
    return `${advice} ${formatMoney(counter)} per ${t.unitLabel}.`;
  }
  return `${t[verdict]}. ${advice} ${formatMoney(counter)} / ${t.unitLabel}.`;
}

export function createDeal(crop: CropKey, quantity: number, offer: number): ActiveDeal {
  const market = SAMPLE_PRICES[crop];
  const { verdict, counter } = evaluateOffer(crop, offer);
  return {
    crop,
    quantity,
    offer,
    initial: offer,
    current: offer,
    market,
    verdict,
    counter,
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
  const { verdict, counter } = evaluateOffer(deal.crop, newOffer);
  const nextCounter = Math.max(newOffer, counter);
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
