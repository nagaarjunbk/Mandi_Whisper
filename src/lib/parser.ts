import { CROP_ALIASES } from '../data/crops.ts';
import type { ActiveDeal, CropKey, MissingField, ParsedOffer } from '../types/mandi.ts';

const DIGIT_MAP: Record<string, string> = {
  '௦': '0', '௧': '1', '௨': '2', '௩': '3', '௪': '4',
  '௫': '5', '௬': '6', '௭': '7', '௮': '8', '௯': '9',
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
};

const SMALL_NUMBERS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  // Tamil 1-90
  'ஒன்று': 1, 'ஒரு': 1, 'இரண்டு': 2, 'ரெண்டு': 2, 'மூன்று': 3, 'நான்கு': 4, 'நாலு': 4,
  'ஐந்து': 5, 'அஞ்சு': 5, 'ஆறு': 6, 'ஏழு': 7, 'எட்டு': 8, 'ஒன்பது': 9,
  'பத்து': 10, 'இருபது': 20, 'முப்பது': 30, 'நாற்பது': 40, 'ஐம்பது': 50,
  'அறுபது': 60, 'எழுபது': 70, 'எண்பது': 80, 'தொண்ணூறு': 90,
  // Hindi 0-90
  'शून्य': 0, 'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5,
  'छह': 6, 'छः': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
  'ग्यारह': 11, 'बारह': 12, 'तेरह': 13, 'चौदह': 14, 'पंद्रह': 15,
  'सोलह': 16, 'सत्रह': 17, 'अठारह': 18, 'उन्नीस': 19, 'बीस': 20,
  'पच्चीस': 25, 'तीस': 30, 'चालीस': 40, 'पचास': 50, 'साठ': 60,
  'सत्तर': 70, 'अस्सी': 80, 'नब्बे': 90
};

const COMPOUND_HUNDREDS: Record<string, number> = {
  'இருநூறு': 200, 'முன்னூறு': 300, 'நானூறு': 400, 'ஐந்நூறு': 500,
  'அறுநூறு': 600, 'எழுநூறு': 700, 'எண்ணூறு': 800, 'தொள்ளாயிரம்': 900
};

const HUNDRED_WORDS = new Set(['hundred', 'நூறு', 'நூற்று', 'सौ']);
const THOUSAND_WORDS = new Set(['thousand', 'ஆயிரம்', 'ஆயிரத்து', 'हजार', 'हज़ार']);

export function normalizeDigits(text: string): string {
  return text.replace(/[௦-௯०-९]/g, ch => DIGIT_MAP[ch] ?? ch).replace(/(\d),(\d)/g, '$1$2');
}

/**
 * Replaces spoken English, Tamil, and Hindi number words with digits
 * while keeping surrounding crop and unit words in place.
 */
export function normalizeNumberWords(text: string): string {
  const normalized = normalizeDigits(text.toLowerCase());
  const rawTokens = normalized.split(/[\s,।]+/).filter(Boolean);
  const out: string[] = [];

  let total = 0;
  let chunk = 0;
  let active = false;

  const flush = () => {
    if (!active) return;
    out.push(String(total + chunk));
    total = 0;
    chunk = 0;
    active = false;
  };

  for (const rawToken of rawTokens) {
    const token = rawToken.replace(/^[^\p{L}\p{M}\p{N}.]+|[^\p{L}\p{M}\p{N}.]+$/gu, '');
    if (!token) continue;

    if (/^\d+(?:\.\d+)?$/.test(token)) {
      flush();
      out.push(token);
      continue;
    }

    if (token in SMALL_NUMBERS) {
      const val = SMALL_NUMBERS[token];
      if (active && !(chunk >= 20 && chunk < 100 && chunk % 10 === 0 && val > 0 && val < 10)) {
        // Handle e.g. "one thousand two" where total=1000 and chunk=0, vs "twenty thirty"
        if (total > 0 && chunk === 0) {
          chunk = val;
        } else {
          flush();
          chunk = val;
        }
      } else {
        chunk += val;
      }
      active = true;
      continue;
    }

    if (token in COMPOUND_HUNDREDS) {
      if (active && (chunk > 0 || total === 0)) {
        flush();
      }
      chunk += COMPOUND_HUNDREDS[token];
      active = true;
      continue;
    }

    if (HUNDRED_WORDS.has(token)) {
      chunk = (active && chunk > 0 ? chunk : 1) * 100;
      active = true;
      continue;
    }

    if (THOUSAND_WORDS.has(token)) {
      total += (active && chunk > 0 ? chunk : 1) * 1000;
      chunk = 0;
      active = true;
      continue;
    }

    flush();
    out.push(token);
  }

  flush();
  return out.join(' ');
}

export function extractNumbers(text: string): number[] {
  const withDigits = normalizeNumberWords(text);
  return (withDigits.match(/\d+(?:\.\d+)?/g) || []).map(Number);
}

export function detectCrop(text: string): CropKey | null {
  const lower = text.toLowerCase();
  return (
    (Object.keys(CROP_ALIASES) as CropKey[]).find(crop =>
      CROP_ALIASES[crop].some(alias => lower.includes(alias))
    ) ?? null
  );
}

export function isGreeting(text: string): boolean {
  return /^(hi|hello|hey|namaste|vanakkam|வணக்கம்|नमस्ते|हाय|हेलो|good\s*(morning|afternoon|evening))\b/i.test(
    text.trim()
  );
}

const QTY_UNIT_REGEX =
  /(\d+(?:\.\d+)?)\s*(?:(?:quintal|quintals|qtl|qtls|kg|kilo|kilos)\b|குவிண்டால்|கிலோ|क्विंटल|किलो)/i;

const OFFER_KEYWORD_REGEX =
  /(?:offering|offer|offered|rs\.?|rupees|inr|₹|rate|price|for|at|gives?|giving|says?|கொடுக்க|விலை|ரூபாய்|கேட்க|சொல்|दे रहा|भाव|रुपये|बोल)\s*(?:is|at|of|for|:)?\s*(\d+(?:\.\d+)?)/i;

const PER_UNIT_OFFER_REGEX =
  /(\d+(?:\.\d+)?)\s*(?:per\s*(?:quintal|qtl|kg|kilo)|\/\s*(?:quintal|qtl|kg|kilo)|rupees|rs\.?|கிலோவுக்கு|குவிண்டாலுக்கு|प्रति\s*(?:क्विंटल|किलो))/i;

export function parseOfferText(text: string, activeDeal: ActiveDeal | boolean | null = false): ParsedOffer {
  const trimmed = text.trim();
  const wordNormalized = normalizeNumberWords(trimmed);
  const lower = wordNormalized.toLowerCase();
  const crop = detectCrop(trimmed);
  const nums = (wordNormalized.match(/\d+(?:\.\d+)?/g) || []).map(Number);

  const hasActiveDeal = Boolean(activeDeal);
  const activeCrop = typeof activeDeal === 'object' && activeDeal ? activeDeal.crop : null;

  const isPerKiloExplicit =
    /(?:per\s*(?:kg|kilo|kilos)|\/\s*(?:kg|kilo)|a\s*kilo|கிலோவுக்கு|ஒரு\s*கிலோ|प्रति\s*किलो)/i.test(
      trimmed
    );

  const hasQuintalUnit =
    /\b(?:quintal|quintals|qtl|qtls)\b|குவிண்டால்|क्विंटल/i.test(lower);
  const hasKiloUnit =
    /\b(?:kg|kilo|kilos)\b|கிலோ|किलो/i.test(lower);

  const unit: 'quintal' | 'kg' | null = isPerKiloExplicit || hasKiloUnit
    ? 'kg'
    : hasQuintalUnit
      ? 'quintal'
      : null;

  const qtyMatch = wordNormalized.match(QTY_UNIT_REGEX);
  const offerKeywordMatch = wordNormalized.match(OFFER_KEYWORD_REGEX);
  const perUnitOfferMatch = wordNormalized.match(PER_UNIT_OFFER_REGEX);

  let quantity: number | null = qtyMatch ? Number(qtyMatch[1]) : null;
  let offer: number | null = offerKeywordMatch
    ? Number(offerKeywordMatch[1])
    : perUnitOfferMatch
      ? Number(perUnitOfferMatch[1])
      : null;

  // Guard against matching the quantity number as the offer when both regexes hit the same number
  if (quantity !== null && offer !== null && quantity === offer && nums.length >= 2) {
    const other = nums.find(n => n !== quantity);
    if (other !== undefined) offer = other;
  }

  // Follow-up offers during an active negotiation
  const matchesActiveCropOrNone = !crop || (activeCrop !== null && crop === activeCrop);
  const isFollowupCue =
    hasActiveDeal &&
    matchesActiveCropOrNone &&
    quantity === null &&
    nums.length === 1 &&
    (/he says|says|counter|now|offers?|offering|கூற|சொல்|बोल|दे रहा/i.test(lower) ||
      nums[0] >= 100 ||
      offer !== null);

  if (isFollowupCue) {
    const nextOffer = offer ?? nums[0];
    return {
      kind: 'followup',
      crop: null,
      quantity: null,
      offer: nextOffer,
      unit: unit ?? 'quintal',
      missingFields: [],
      needsUnitConfirmation: isPerKiloExplicit || nextOffer < 200,
      isPerKiloExplicit,
      confidence: offer !== null ? 'high' : 'medium',
      raw: trimmed
    };
  }

  // Fallback positional disambiguation when explicit unit/offer keywords are partial
  if (quantity === null && offer === null) {
    if (nums.length >= 2) {
      quantity = nums[nums.length - 2];
      offer = nums[nums.length - 1];
    } else if (nums.length === 1) {
      const single = nums[0];
      if (single >= 200 || isPerKiloExplicit) {
        offer = single;
      } else if (crop) {
        // Single small number with a crop and no unit could be either quantity or per-kg price
        offer = single;
      }
    }
  } else if (quantity !== null && offer === null && nums.length >= 2) {
    offer = nums.find(n => n !== quantity) ?? nums[nums.length - 1];
  } else if (offer !== null && quantity === null && nums.length >= 2) {
    quantity = nums.find(n => n !== offer) ?? nums[0];
  }

  const missingFields: MissingField[] = [];
  if (!crop) missingFields.push('crop');
  if (!quantity || quantity <= 0) missingFields.push('quantity');
  if (!offer || offer <= 0) missingFields.push('offer');

  if (missingFields.length === 0) {
    const resolvedUnit = unit ?? 'quintal';
    const confidence = qtyMatch && (offerKeywordMatch || perUnitOfferMatch) ? 'high' : 'medium';
    return {
      kind: 'offer',
      crop,
      quantity,
      offer,
      unit: resolvedUnit,
      missingFields: [],
      needsUnitConfirmation: isPerKiloExplicit || resolvedUnit === 'kg' || (offer !== null && offer < 200),
      isPerKiloExplicit,
      confidence,
      raw: trimmed
    };
  }

  if (isGreeting(trimmed) && !crop && nums.length === 0) {
    return {
      kind: 'greeting',
      crop: null,
      quantity: null,
      offer: null,
      unit: null,
      missingFields: ['crop', 'quantity', 'offer'],
      needsUnitConfirmation: false,
      isPerKiloExplicit: false,
      confidence: 'high',
      raw: trimmed
    };
  }

  if (crop || quantity !== null || offer !== null) {
    return {
      kind: 'incomplete',
      crop,
      quantity,
      offer,
      unit,
      missingFields,
      needsUnitConfirmation: Boolean(offer !== null && (isPerKiloExplicit || offer < 200)),
      isPerKiloExplicit,
      confidence: 'low',
      raw: trimmed
    };
  }

  return {
    kind: 'text',
    crop: null,
    quantity: null,
    offer: null,
    unit: null,
    missingFields: ['crop', 'quantity', 'offer'],
    needsUnitConfirmation: false,
    isPerKiloExplicit: false,
    confidence: 'low',
    raw: trimmed
  };
}

export interface PartialOfferState {
  crop: CropKey | null;
  quantity: number | null;
  offer: number | null;
  unit: 'quintal' | 'kg' | null;
  isPerKiloExplicit: boolean;
}

/**
 * Merges a follow-up answer (such as "40 quintal" or "Tomato" or "900") into an
 * incomplete offer so farmers do not have to repeat the whole sentence.
 */
export function mergePartialOffer(prev: PartialOfferState, text: string): ParsedOffer {
  const direct = parseOfferText(text, false);
  const nums = extractNumbers(text);

  let crop = direct.crop ?? prev.crop;
  let quantity = direct.quantity ?? prev.quantity;
  let offer = direct.offer ?? prev.offer;
  let unit = direct.unit ?? prev.unit;
  const isPerKiloExplicit = direct.isPerKiloExplicit || prev.isPerKiloExplicit;

  // If exactly one field was missing and the user replied with a single number, bind it to that missing field
  if (nums.length === 1) {
    if (!prev.quantity && prev.offer) {
      quantity = nums[0];
    } else if (!prev.offer && prev.quantity) {
      offer = nums[0];
    }
  }

  const missingFields: MissingField[] = [];
  if (!crop) missingFields.push('crop');
  if (!quantity || quantity <= 0) missingFields.push('quantity');
  if (!offer || offer <= 0) missingFields.push('offer');

  if (missingFields.length === 0 && crop && quantity && offer) {
    const resolvedUnit = unit ?? 'quintal';
    return {
      kind: 'offer',
      crop,
      quantity,
      offer,
      unit: resolvedUnit,
      missingFields: [],
      needsUnitConfirmation: isPerKiloExplicit || resolvedUnit === 'kg' || offer < 200,
      isPerKiloExplicit,
      confidence: 'medium',
      raw: text.trim()
    };
  }

  return {
    kind: 'incomplete',
    crop,
    quantity,
    offer,
    unit,
    missingFields,
    needsUnitConfirmation: Boolean(offer !== null && (isPerKiloExplicit || offer < 200)),
    isPerKiloExplicit,
    confidence: 'low',
    raw: text.trim()
  };
}
