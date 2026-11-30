import test from 'node:test';
import assert from 'node:assert/strict';
import { mergePartialOffer, parseOfferText } from '../src/lib/parser.ts';
import { appendFollowupOffer, createDeal, evaluateOffer } from '../src/lib/negotiation.ts';
import { checkFreshness, sampleMarketAdapter } from '../src/lib/marketAdapter.ts';

test('parses English crop offer and word numbers', () => {
  const parsed = parseOfferText('Tomato, 40 quintal, he is offering 900');
  assert.equal(parsed.kind, 'offer');
  assert.equal(parsed.crop, 'tomato');
  assert.equal(parsed.quantity, 40);
  assert.equal(parsed.offer, 900);

  const words = parseOfferText('Tomato forty quintal offering nine hundred');
  assert.equal(words.kind, 'offer');
  assert.equal(words.quantity, 40);
  assert.equal(words.offer, 900);
});

test('parses Tamil script, Tamil-English transliteration, and Tamil number words', () => {
  const tamil = parseOfferText('தக்காளி 40 குவிண்டால் 900');
  assert.equal(tamil.kind, 'offer');
  assert.equal(tamil.crop, 'tomato');
  assert.equal(tamil.quantity, 40);
  assert.equal(tamil.offer, 900);

  const tamilWords = parseOfferText('தக்காளி நாற்பது குவிண்டால் தொள்ளாயிரம்');
  assert.equal(tamilWords.kind, 'offer');
  assert.equal(tamilWords.crop, 'tomato');
  assert.equal(tamilWords.quantity, 40);
  assert.equal(tamilWords.offer, 900);

  const translit = parseOfferText('thakkali 20 quintal 1100');
  assert.equal(translit.kind, 'offer');
  assert.equal(translit.crop, 'tomato');
  assert.equal(translit.quantity, 20);
  assert.equal(translit.offer, 1100);
});

test('parses Hindi script and Hindi number words', () => {
  const hindi = parseOfferText('टमाटर 40 क्विंटल 900');
  assert.equal(hindi.kind, 'offer');
  assert.equal(hindi.crop, 'tomato');
  assert.equal(hindi.quantity, 40);
  assert.equal(hindi.offer, 900);

  const hindiWords = parseOfferText('टमाटर चालीस क्विंटल नौ सौ');
  assert.equal(hindiWords.kind, 'offer');
  assert.equal(hindiWords.crop, 'tomato');
  assert.equal(hindiWords.quantity, 40);
  assert.equal(hindiWords.offer, 900);
});

test('detects missing crop, missing quantity, and missing price and merges follow-ups', () => {
  const missingCrop = parseOfferText('40 quintal, 900');
  assert.equal(missingCrop.kind, 'incomplete');
  assert.deepEqual(missingCrop.missingFields, ['crop']);

  const missingQty = parseOfferText('Tomato 900');
  assert.equal(missingQty.kind, 'incomplete');
  assert.equal(missingQty.crop, 'tomato');
  assert.equal(missingQty.offer, 900);
  assert.deepEqual(missingQty.missingFields, ['quantity']);

  const completed = mergePartialOffer(missingQty, '40 quintal');
  assert.equal(completed.kind, 'offer');
  assert.equal(completed.crop, 'tomato');
  assert.equal(completed.quantity, 40);
  assert.equal(completed.offer, 900);

  const missingPrice = parseOfferText('Tomato 40 quintal');
  assert.equal(missingPrice.kind, 'incomplete');
  assert.deepEqual(missingPrice.missingFields, ['offer']);
});

test('flags low price ₹90 and explicit per-kilo quotes for unit confirmation without auto-converting', () => {
  const lowPrice = parseOfferText('Tomato 40 quintal 90');
  assert.equal(lowPrice.kind, 'offer');
  assert.equal(lowPrice.offer, 90);
  assert.equal(lowPrice.needsUnitConfirmation, true);
  assert.equal(lowPrice.isPerKiloExplicit, false);

  const perKilo = parseOfferText('Tomato 40 quintal 90 per kilo');
  assert.equal(perKilo.kind, 'offer');
  assert.equal(perKilo.offer, 90);
  assert.equal(perKilo.needsUnitConfirmation, true);
  assert.equal(perKilo.isPerKiloExplicit, true);
});

test('recognizes greetings and general text without failing', () => {
  const hi = parseOfferText('Hi');
  assert.equal(hi.kind, 'greeting');

  const hello = parseOfferText('Hello there');
  assert.equal(hello.kind, 'greeting');

  const other = parseOfferText('testing microphone check');
  assert.equal(other.kind, 'text');
});

test('evaluates all four verdicts, follow-ups, and market freshness', () => {
  assert.equal(evaluateOffer('tomato', 900).verdict, 'low');
  assert.equal(evaluateOffer('tomato', 1100).verdict, 'below');
  assert.equal(evaluateOffer('tomato', 1200).verdict, 'fair');
  assert.equal(evaluateOffer('tomato', 1300).verdict, 'good');

  const deal = createDeal('tomato', 40, 900);
  const followupParsed = parseOfferText('he says 1050', deal);
  assert.equal(followupParsed.kind, 'followup');
  assert.equal(followupParsed.offer, 1050);

  const next = appendFollowupOffer(deal, 1050);
  assert.equal(next.stages.length, 2);
  assert.equal(next.current, 1050);
  assert.equal(next.initial, 900);
  assert.ok(next.counter >= next.market.min);
  assert.ok(next.counter >= next.current);

  const ref = sampleMarketAdapter.getReferencePrice('tomato');
  assert.equal(ref.isSample, true);
  assert.equal(checkFreshness('2026-01-01', new Date('2026-11-30')).isStale, true);
  assert.equal(checkFreshness('2026-11-30', new Date('2026-11-30')).isStale, false);
});
