import { useCallback, useEffect, useState } from 'react';
import { CROP_NAMES, getLangKey, TRANSLATIONS } from './data/crops';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import {
  appendFollowupOffer,
  buildAdviceText,
  createDeal,
  formatMoney
} from './lib/negotiation';
import { parseOfferText } from './lib/parser';
import type { ActiveDeal, LanguageCode, SaleRecord } from './types/mandi';

const STORAGE_KEY = 'mandi-sales';

const DEMO_PHRASES = [
  { label: '🍅 Tomato · ₹900', phrase: 'Tomato, 40 quintal, he is offering 900' },
  { label: '🧅 Onion · ₹1,200', phrase: 'Onion, 20 quintal, he is offering 1200' },
  { label: '🥔 Potato · ₹800', phrase: 'Potato, 15 quintal, he is offering 800' }
];

const VERDICT_BADGE_STYLES = {
  low: 'bg-[#f9d7d2] text-[#8b261a]',
  below: 'bg-[#ffedcf] text-[#88540e]',
  fair: 'bg-[#e0f0d9] text-[#28623c]',
  good: 'bg-[#c9edcf] text-[#155c30]'
};

interface TextFeedback {
  badge: string;
  title: string;
  reply: string;
}

export function App() {
  const [language, setLanguage] = useState<LanguageCode>('en-IN');
  const [textInput, setTextInput] = useState('');
  const [activeDeal, setActiveDeal] = useState<ActiveDeal | null>(null);
  const [textFeedback, setTextFeedback] = useState<TextFeedback | null>(null);
  const [showCloseForm, setShowCloseForm] = useState(false);
  const [finalPrice, setFinalPrice] = useState('');
  const [sales, setSales] = useState<SaleRecord[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const langKey = getLangKey(language);
  const t = TRANSLATIONS[langKey];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sales));
  }, [sales]);

  const handleAnalyzeText = useCallback(
    (rawText: string, speakFn?: (msg: string) => void) => {
      const trimmed = rawText.trim();
      if (!trimmed) {
        alert(t.empty);
        return;
      }

      const parsed = parseOfferText(trimmed, Boolean(activeDeal));

      if (parsed.kind === 'followup' && activeDeal && parsed.offer) {
        if (parsed.needsUnitConfirmation) {
          if (!confirm(`₹${parsed.offer} seems unusually low. Is it per quintal, not per kilo?`)) {
            return;
          }
        }
        const updated = appendFollowupOffer(activeDeal, parsed.offer);
        setActiveDeal(updated);
        setTextFeedback(null);
        setShowCloseForm(false);
        const advice = buildAdviceText(updated.verdict, updated.counter, langKey);
        speakFn?.(advice);
        return;
      }

      if (parsed.kind === 'offer' && parsed.crop && parsed.quantity && parsed.offer) {
        if (parsed.needsUnitConfirmation) {
          if (!confirm(`₹${parsed.offer} seems unusually low. Is it per quintal, not per kilo?`)) {
            return;
          }
        }
        const deal = createDeal(parsed.crop, parsed.quantity, parsed.offer);
        setActiveDeal(deal);
        setTextFeedback(null);
        setShowCloseForm(false);
        const advice = buildAdviceText(deal.verdict, deal.counter, langKey);
        speakFn?.(advice);
        return;
      }

      // Recognize all other kinds of text (greetings like Hi/Hello or general phrases)
      const isHello = parsed.kind === 'greeting';
      const reply = isHello
        ? `Hello! You said: "${trimmed}". Speak or type a crop, quantity, and offer (e.g. Tomato, 40 quintal, he is offering 900).`
        : `Recognized: "${trimmed}". To check a mandi price, include a crop (Tomato, Onion, Potato, Paddy, Banana), quantity, and offer.`;

      setActiveDeal(null);
      setShowCloseForm(false);
      setTextFeedback({
        badge: isHello ? 'HELLO' : 'TEXT',
        title: t.recognizedTitle,
        reply
      });
      speakFn?.(reply);
    },
    [activeDeal, langKey, t]
  );

  const { voiceState, hint, provider, toggleListening, speak } = useVoiceAssistant({
    language,
    getCurrentText: () => textInput,
    onTranscriptChange: setTextInput,
    onSpeechComplete: finalText => handleAnalyzeText(finalText, speak)
  });

  const handleSaveSale = () => {
    if (!activeDeal) return;
    const final = Number(finalPrice);
    if (!final || final <= 0) {
      alert('Enter a valid final price.');
      return;
    }
    const record: SaleRecord = {
      crop: activeDeal.crop,
      quantity: activeDeal.quantity,
      initial: activeDeal.initial,
      final,
      date: new Date().toLocaleString(),
      difference: (final - activeDeal.initial) * activeDeal.quantity
    };
    setSales(prev => [record, ...prev]);
    setShowCloseForm(false);
    speak(t.saved);
  };

  const totalDifference = sales.reduce((sum, row) => sum + row.difference, 0);
  const markerLeft = activeDeal
    ? Math.max(
        0,
        Math.min(
          100,
          ((activeDeal.offer - activeDeal.market.min) /
            (activeDeal.market.max - activeDeal.market.min)) *
            100
        )
      )
    : 0;

  return (
    <main className="mx-auto max-w-[700px] px-4 pb-9 pt-4 sm:px-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#164c37] font-extrabold text-white">
            MW
          </div>
          <div>
            <h1 className="m-0 text-[19px] font-bold text-[#164c37]">Mandi Whisper</h1>
            <p className="m-0 text-xs text-[#69776f]">{t.subtitle}</p>
          </div>
        </div>
        <select
          aria-label="Language"
          value={language}
          onChange={e => setLanguage(e.target.value as LanguageCode)}
          className="rounded-xl border border-[#dfe5dd] bg-white px-2.5 py-2.5 text-sm text-[#18251f]"
        >
          <option value="en-IN">English</option>
          <option value="ta-IN">தமிழ்</option>
          <option value="hi-IN">हिन्दी</option>
        </select>
      </header>

      <section className="mt-5 rounded-[28px] bg-[#164c37] px-5 py-6 text-center text-white shadow-[0_15px_40px_rgba(22,76,55,0.12)] sm:px-6">
        <span className="text-[11px] font-extrabold tracking-[1.6px] text-[#d9f36a]">
          {t.tag}
        </span>
        <h2 className="my-3 text-[clamp(30px,8vw,42px)] font-bold leading-[1.12]">
          {t.headlineLine1}
          <br />
          {t.headlineLine2}
        </h2>
        <p className="mx-auto max-w-[400px] text-[#d8e8dc]">{t.description}</p>

        <div className="mx-auto mb-3 mt-6">
          <button
            type="button"
            onClick={toggleListening}
            aria-label="Start or stop voice input"
            className={`mx-auto flex h-[145px] w-[145px] cursor-pointer flex-col items-center justify-center gap-1 rounded-full border-8 border-white/15 font-extrabold text-[#103b2b] transition ${
              voiceState === 'listening'
                ? 'mic-listening bg-[#ffdf7b]'
                : 'bg-[#d9f36a] shadow-[0_0_0_8px_rgba(255,255,255,0.06)] hover:brightness-105'
            }`}
          >
            <span className="text-[38px] leading-none">🎙</span>
            <span className="px-2 text-sm leading-tight">
              {voiceState === 'listening'
                ? t.listen
                : voiceState === 'transcribing'
                  ? t.transcribing
                  : t.start}
            </span>
          </button>
          <p className="mt-2.5 text-xs text-[#cbdcd0]">{hint}</p>
          <p className="mt-1 text-[11px] text-[#a7c2b1]">
            Voice engine:{' '}
            {provider === 'browser'
              ? 'Browser Speech API'
              : provider === 'whisper'
                ? 'Server Whisper API'
                : 'Text / Demo fallback'}
          </p>
        </div>

        <div className="my-5 text-[11px] tracking-[1.3px] text-[#cbdcd0]">{t.orDemo}</div>
        <div className="flex flex-wrap justify-center gap-2">
          {DEMO_PHRASES.map(item => (
            <button
              key={item.phrase}
              type="button"
              onClick={() => {
                setTextInput(item.phrase);
                handleAnalyzeText(item.phrase, speak);
              }}
              className="cursor-pointer rounded-full border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              {item.label}
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={textInput}
          onChange={e => setTextInput(e.target.value)}
          placeholder={t.placeholder}
          className="mb-2.5 mt-3.5 block w-full resize-y rounded-[14px] border border-white/35 bg-white p-3.5 text-base text-[#18251f] placeholder:text-[#69776f]"
        />
        <button
          type="button"
          onClick={() => handleAnalyzeText(textInput, speak)}
          className="w-full cursor-pointer rounded-[13px] bg-white px-4 py-3.5 text-base font-bold text-[#164c37] transition hover:bg-[#f7f7f1]"
        >
          {t.analyzeBtn}
        </button>
      </section>

      {(activeDeal || textFeedback) && (
        <section className="mt-4 rounded-[24px] border border-[#dfe5dd] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-extrabold tracking-[1px] ${
                activeDeal
                  ? VERDICT_BADGE_STYLES[activeDeal.verdict]
                  : VERDICT_BADGE_STYLES.fair
              }`}
            >
              {activeDeal ? t[activeDeal.verdict].toUpperCase() : textFeedback?.badge}
            </span>
            <span className="text-[10px] font-extrabold tracking-[0.6px] text-[#a17b30]">
              SAMPLE MARKET DATA
            </span>
          </div>

          <h2 className="mb-1.5 mt-3 text-xl font-bold">
            {activeDeal ? `${t.title} · ${CROP_NAMES[langKey][activeDeal.crop]}` : textFeedback?.title}
          </h2>
          <p className="text-[19px] font-bold leading-[1.35]">
            {activeDeal
              ? buildAdviceText(activeDeal.verdict, activeDeal.counter, langKey)
              : textFeedback?.reply}
          </p>

          {activeDeal && (
            <>
              <div className="my-5 grid grid-cols-3 gap-2">
                <div className="rounded-[13px] bg-[#f5f7f3] px-2.5 py-3">
                  <small className="block text-[11px] text-[#69776f]">Buyer offer</small>
                  <strong className="mt-1 block text-[17px]">{formatMoney(activeDeal.offer)}</strong>
                </div>
                <div className="rounded-[13px] bg-[#f5f7f3] px-2.5 py-3">
                  <small className="block text-[11px] text-[#69776f]">Indicative modal</small>
                  <strong className="mt-1 block text-[17px]">
                    {formatMoney(activeDeal.market.modal)}
                  </strong>
                </div>
                <div className="rounded-[13px] bg-[#f5f7f3] px-2.5 py-3">
                  <small className="block text-[11px] text-[#69776f]">Range (min–max)</small>
                  <strong className="mt-1 block text-[17px]">
                    {formatMoney(activeDeal.market.min)}–{formatMoney(activeDeal.market.max)}
                  </strong>
                </div>
              </div>

              <div className="relative mx-1.5 my-6 h-3 rounded-full bg-[#e8eee6]">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#c8e3b9] to-[#8fc69a]" />
                <div
                  className="absolute -top-[7px] h-[26px] w-1 rounded-[3px] bg-[#b94735]"
                  style={{ left: `${markerLeft}%` }}
                />
              </div>

              <div className="rounded-2xl bg-[#eef5e8] p-4">
                <small className="block text-[11px] text-[#69776f]">Suggested counter-offer</small>
                <strong className="mt-1 block text-[25px] text-[#164c37]">
                  {formatMoney(activeDeal.counter)} / quintal
                </strong>
                <p className="mt-1 text-[13px] text-[#69776f]">{t.confirm}</p>
              </div>

              {activeDeal.stages.length > 0 && (
                <div className="mt-4 rounded-xl border border-[#dfe5dd] bg-[#f7f7f1] p-3">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#69776f]">
                    Negotiation timeline
                  </div>
                  <div className="space-y-1.5 text-sm">
                    {activeDeal.stages.map((s, idx) => (
                      <div key={`${s.stage}-${idx}`} className="flex items-center justify-between">
                        <span className="font-semibold text-[#18251f]">
                          {s.stage} ({s.timestamp})
                        </span>
                        <span className="text-[#69776f]">
                          Offer {formatMoney(s.offer)} → Ask {formatMoney(s.counter)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setShowCloseForm(true);
                    setFinalPrice(String(activeDeal.offer));
                  }}
                  className="flex-1 cursor-pointer rounded-[13px] bg-[#d9f36a] px-4 py-3.5 font-bold text-[#103b2b]"
                >
                  Sold at this price
                </button>
              </div>

              {showCloseForm && (
                <div className="mt-3.5 rounded-[15px] bg-[#f7f7f1] p-3.5">
                  <label className="block text-[13px] font-bold">
                    Final price per quintal (₹)
                    <input
                      type="number"
                      inputMode="decimal"
                      value={finalPrice}
                      onChange={e => setFinalPrice(e.target.value)}
                      placeholder="Enter final selling price"
                      className="my-2 block w-full rounded-xl border border-[#dfe5dd] bg-white p-3 font-normal"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleSaveSale}
                    className="w-full cursor-pointer rounded-[13px] bg-[#d9f36a] px-4 py-3 font-bold text-[#103b2b]"
                  >
                    Save sale
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      <section className="mt-4 rounded-[24px] border border-[#dfe5dd] bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="m-0 text-lg font-bold">Sales log</h2>
            <p className="my-0.5 text-xs text-[#69776f]">Saved on this device</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (confirm('Delete all saved sales on this device?')) {
                setSales([]);
              }
            }}
            className="cursor-pointer border-0 bg-transparent text-sm text-[#69776f] underline"
          >
            Clear
          </button>
        </div>

        {sales.length === 0 ? (
          <div className="py-4 text-sm text-[#69776f]">Your completed deals will appear here.</div>
        ) : (
          <>
            <div className="mt-2">
              {sales.map((item, idx) => (
                <div
                  key={`${item.date}-${idx}`}
                  className="flex justify-between gap-3 border-t border-[#dfe5dd] py-3"
                >
                  <div>
                    <strong className="block">
                      {CROP_NAMES.en[item.crop] || item.crop} · {item.quantity || 0} qtl
                    </strong>
                    <small className="block text-[#69776f]">
                      {item.date} · {formatMoney(item.initial)} → {formatMoney(item.final)} / qtl
                    </small>
                  </div>
                  <div className="whitespace-nowrap font-extrabold text-[#164c37]">
                    {item.difference >= 0 ? '+' : ''}
                    {formatMoney(item.difference)}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-[14px] bg-[#eef5e8] p-3.5">
              <span className="block text-xs text-[#69776f]">Difference from initial offers</span>
              <strong className="text-[22px] text-[#164c37]">
                {totalDifference >= 0 ? '+' : ''}
                {formatMoney(totalDifference)}
              </strong>
              <small className="block text-xs text-[#69776f]">Not verified income</small>
            </div>
          </>
        )}
      </section>

      <footer className="px-1 pt-3 text-center text-xs text-[#69776f]">
        <p className="my-2">
          Prices are illustrative sample data—not live mandi prices. Advice ignores quality,
          transport costs and urgency. You decide when to sell.
        </p>
        <p className="my-2">
          Voice is the primary interface. Demo input is available if speech recognition is
          unavailable.
        </p>
      </footer>
    </main>
  );
}

export default App;
