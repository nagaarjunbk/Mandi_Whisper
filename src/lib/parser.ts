import { CROP_ALIASES } from '../data/crops.ts';
import type { CropKey, ParsedOffer } from '../types/mandi.ts';

const DIGIT_MAP: Record<string, string> = {
  '௦': '0', '௧': '1', '௨': '2', '௩': '3', '௪': '4',
  '௫': '5', '௬': '6', '௭': '7', '௮': '8', '௯': '9',
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
};

const WORD_NUMBERS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  // Tamil number words
  'பத்து': 10, 'இருபது': 20, 'முப்பது': 30, 'நாற்பது': 40, 'ஐம்பது': 50,
  'அறுபது': 60, 'எழுபது': 70, 'எண்பது': 80, 'தொண்ணூறு': 90,
  // Hindi number words
  'दस': 10, 'पंद्रह': 15, 'बीस': 20, 'पच्चीस': 25, 'तीस': 30, 'चालीस': 40, 'पचास': 50,
  'साठ': 60, 'सत्तर': 70, 'अस्सी': 80, 'नब्बे': 90
};

const MULTIPLIERS: Record<string, number> = {
  hundred: 100,
  thousand: 1000,
  'நூறு': 100,
  'ஆயிரம்': 1000,
  'सौ': 100,
  'हजार': 1000,
  'हज़ार': 1000
};

export function normalizeDigits(text: string): string {
  return text.replace(/[௦-௯०-९]/g, ch => DIGIT_MAP[ch] ?? ch).replace(/(\d),(\d)/g, '$1$2');
}

export function extractNumbers(text: string): number[] {
  const normalized = normalizeDigits(text.toLowerCase());
  const tokens = normalized.split(/[\s,।]+/).filter(Boolean);
  const numbers: number[] = [];
  let current: number | null = null;

  for (const rawToken of tokens) {
    const token = rawToken.replace(/^[^\p{L}\p{N}.]+|[^\p{L}\p{N}.]+$/gu, '');
    if (!token) continue;

    if (/^\d+(?:\.\d+)?$/.test(token)) {
      if (current !== null) numbers.push(current);
      current = Number(token);
      continue;
    }

    if (token in WORD_NUMBERS) {
      const val = WORD_NUMBERS[token];
      current = current !== null && current < 100 && val < 10 ? current + val : (current !== null ? (numbers.push(current), val) : val);
      continue;
    }

    if (token in MULTIPLIERS) {
      const mult = MULTIPLIERS[token];
      current = current !== null ? current * mult : mult;
      continue;
    }

    if (current !== null) {
      numbers.push(current);
      current = null;
    }
  }
  if (current !== null) numbers.push(current);

  if (numbers.length === 0) {
    return (normalized.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  }
  return numbers;
}

export function detectCrop(text: string): CropKey | null {
  const lower = text.toLowerCase();
  return (Object.keys(CROP_ALIASES) as CropKey[]).find(crop =>
    CROP_ALIASES[crop].some(alias => lower.includes(alias))
  ) ?? null;
}

export function isGreeting(text: string): boolean {
  return /^(hi|hello|hey|namaste|vanakkam|வணக்கம்|नमस्ते|हाय|हेलो|good\s*(morning|afternoon|evening))\b/i.test(
    text.trim()
  );
}

export function parseOfferText(text: string, hasActiveDeal = false): ParsedOffer {
  const trimmed = text.trim();
  const normalized = normalizeDigits(trimmed);
  const lower = normalized.toLowerCase();
  const crop = detectCrop(lower);
  const nums = extractNumbers(normalized);

  const isFollowupCue =
    hasActiveDeal &&
    !crop &&
    nums.length === 1 &&
    (/he says|says|counter|now|offers?|offering|கூற|சொல்|बोल|दे रहा/i.test(lower) || nums[0] >= 100);

  if (isFollowupCue) {
    return {
      kind: 'followup',
      crop: null,
      quantity: null,
      offer: nums[0],
      unit: 'quintal',
      needsUnitConfirmation: nums[0] < 200,
      raw: trimmed
    };
  }

  let quantity: number | null = null;
  let offer: number | null = null;

  const qtyMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:quintal|quintals|qtl|kg|kilo|kilos|குவிண்டால்|கிலோ|क्विंटल|किलो)/i);
  const offerMatch = normalized.match(/(?:offering|offer|offered|rs\.?|rupees|₹|rate|price|கொடுக்க|விலை|दे रहा|भाव|रुपये)\s*(?:is|at|of|for|:)?\s*(\d+(?:\.\d+)?)/i);

  if (qtyMatch) quantity = Number(qtyMatch[1]);
  if (offerMatch) offer = Number(offerMatch[1]);

  if (quantity === null && offer === null) {
    if (nums.length >= 2) {
      quantity = nums[nums.length - 2];
      offer = nums[nums.length - 1];
    } else if (nums.length === 1) {
      offer = nums[0];
    }
  } else if (quantity !== null && offer === null && nums.length >= 2) {
    offer = nums.find(n => n !== quantity) ?? nums[nums.length - 1];
  } else if (offer !== null && quantity === null && nums.length >= 2) {
    quantity = nums.find(n => n !== offer) ?? nums[0];
  }

  const unit: 'quintal' | 'kg' | null =
    /\b(?:kg|kilo|kilos)\b|கிலோ|किलो/i.test(lower)
      ? 'kg'
      : /\b(?:quintal|quintals|qtl)\b|குவிண்டால்|क्विंटल/i.test(lower)
        ? 'quintal'
        : crop && quantity && offer
          ? 'quintal'
          : null;

  if (crop && quantity && offer) {
    return {
      kind: 'offer',
      crop,
      quantity,
      offer,
      unit,
      needsUnitConfirmation: unit === 'kg' || offer < 200,
      raw: trimmed
    };
  }

  if (isGreeting(trimmed)) {
    return {
      kind: 'greeting',
      crop,
      quantity,
      offer,
      unit,
      needsUnitConfirmation: false,
      raw: trimmed
    };
  }

  return {
    kind: 'text',
    crop,
    quantity,
    offer,
    unit,
    needsUnitConfirmation: false,
    raw: trimmed
  };
}
