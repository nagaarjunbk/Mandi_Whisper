import test from 'node:test';
import assert from 'node:assert/strict';
import { parseOfferText } from '../src/lib/parser.ts';
import { appendFollowupOffer, createDeal, evaluateOffer } from '../src/lib/negotiation.ts';

test('parses English crop offer', () => {
  const parsed = parseOfferText('Tomato, 40 quintal, he is offering 900');
  assert.equal(parsed.kind, 'offer');
  assert.equal(parsed.crop, 'tomato');
  assert.equal(parsed.quantity, 40);
  assert.equal(parsed.offer, 900);
});

test('parses Tamil script and Tamil-English transliteration', () => {
  const tamil = parseOfferText('தக்காளி 40 குவிண்டால் 900');
  assert.equal(tamil.kind, 'offer');
  assert.equal(tamil.crop, 'tomato');
  assert.equal(tamil.quantity, 40);
  assert.equal(tamil.offer, 900);

  const translit = parseOfferText('thakkali 20 quintal 1100');
  assert.equal(translit.kind, 'offer');
  assert.equal(translit.crop, 'tomato');
  assert.equal(translit.quantity, 20);
  assert.equal(translit.offer, 1100);
});

test('parses Hindi script and number words', () => {
  const hindi = parseOfferText('टमाटर 40 क्विंटल 900');
  assert.equal(hindi.kind, 'offer');
  assert.equal(hindi.crop, 'tomato');
  assert.equal(hindi.quantity, 40);
  assert.equal(hindi.offer, 900);

  const words = parseOfferText('Tomato forty quintal offering nine hundred');
  assert.equal(words.kind, 'offer');
  assert.equal(words.quantity, 40);
  assert.equal(words.offer, 900);
});

test('recognizes greetings and general text without failing', () => {
  const hi = parseOfferText('Hi');
  assert.equal(hi.kind, 'greeting');

  const hello = parseOfferText('Hello there');
  assert.equal(hello.kind, 'greeting');

  const other = parseOfferText('testing microphone check');
  assert.equal(other.kind, 'text');
});

test('evaluates verdicts and negotiation timeline', () => {
  assert.equal(evaluateOffer('tomato', 900).verdict, 'low');
  assert.equal(evaluateOffer('tomato', 1100).verdict, 'below');
  assert.equal(evaluateOffer('tomato', 1200).verdict, 'fair');
  assert.equal(evaluateOffer('tomato', 1300).verdict, 'good');

  const deal = createDeal('tomato', 40, 900);
  const next = appendFollowupOffer(deal, 1050);
  assert.equal(next.stages.length, 2);
  assert.equal(next.current, 1050);
});
