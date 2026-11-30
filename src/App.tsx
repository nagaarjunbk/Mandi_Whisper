import { useCallback, useEffect, useState } from 'react';
import { OfferAnalysisCard } from './components/OfferAnalysisCard';
import { SalesLog } from './components/SalesLog';
import { CROP_NAMES, DEMO_PHRASES, getLangKey, TRANSLATIONS } from './data/crops';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import { SAMPLE_MARKETS } from './lib/marketAdapter';
import { appendFollowupOffer, buildAdviceText, createDeal, formatMoney } from './lib/negotiation';
import { mergePartialOffer, parseOfferText, type PartialOfferState } from './lib/parser';
import type { ActiveDeal, CropKey, LanguageCode, ParsedOffer, SaleRecord } from './types/mandi';

const STORAGE_KEY = 'mandi-sales';
const ALL_CROPS: CropKey[] = ['tomato', 'onion', 'potato', 'paddy', 'banana'];

interface TextFeedback {
  badge: string;
  title: string;
  reply: string;
}

interface PendingUnitConfirmation {
  mode: 'offer' | 'followup';
  crop: CropKey | null;
  quantity: number | null;
  offer: number;
  isPerKiloExplicit: boolean;
}

export function App() {
  const [language, setLanguage] = useState<LanguageCode>('en-IN');
  const [marketId, setMarketId] = useState<string>(SAMPLE_MARKETS[0].id);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [textInput, setTextInput] = useState('');
  const [activeDeal, setActiveDeal] = useState<ActiveDeal | null>(null);
  const [pendingPartial, setPendingPartial] = useState<PartialOfferState | null>(null);
  const [pendingUnitCheck, setPendingUnitCheck] = useState<PendingUnitConfirmation | null>(null);
  const [textFeedback, setTextFeedback] = useState<TextFeedback | null>(null);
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

  const applyConfirmedOffer = useCallback(
    (
      crop: CropKey,
      quantity: number,
      offer: number,
      speakFn?: (msg: string) => void
    ) => {
      const deal = createDeal(crop, quantity, offer, marketId);
      setActiveDeal(deal);
      setPendingPartial(null);
      setPendingUnitCheck(null);
      setTextFeedback(null);
      const advice = buildAdviceText(deal.verdict, deal.counter, langKey);
      speakFn?.(advice);
    },
    [langKey, marketId]
  );

  const applyConfirmedFollowup = useCallback(
    (offer: number, speakFn?: (msg: string) => void) => {
      if (!activeDeal) return;
      const updated = appendFollowupOffer(activeDeal, offer);
      setActiveDeal(updated);
      setPendingPartial(null);
      setPendingUnitCheck(null);
      setTextFeedback(null);
      const advice = buildAdviceText(
        updated.verdict,
        updated.counter,
        langKey,
        activeDeal.offer,
        updated.offer
      );
      speakFn?.(advice);
    },
    [activeDeal, langKey]
  );

  const buildMissingPrompt = useCallback(
    (parsed: ParsedOffer) => {
      const firstMissing = parsed.missingFields[0];
      if (firstMissing === 'crop') return t.askCrop;
      if (firstMissing === 'quantity') return t.askQuantity;
      return t.askPrice;
    },
    [t]
  );

  const handleAnalyzeText = useCallback(
    (rawText: string, speakFn?: (msg: string) => void) => {
      const trimmed = rawText.trim();
      if (!trimmed) {
        setTextFeedback({
          badge: 'INFO',
          title: t.recognizedTitle,
          reply: t.empty
        });
        speakFn?.(t.empty);
        return;
      }

      const parsed = pendingPartial
        ? mergePartialOffer(pendingPartial, trimmed)
        : parseOfferText(trimmed, activeDeal);

      if (parsed.kind === 'followup' && activeDeal && parsed.offer) {
        if (parsed.needsUnitConfirmation) {
          setPendingUnitCheck({
            mode: 'followup',
            crop: activeDeal.crop,
            quantity: activeDeal.quantity,
            offer: parsed.offer,
            isPerKiloExplicit: parsed.isPerKiloExplicit
          });
          setTextFeedback(null);
          const prompt = parsed.isPerKiloExplicit
            ? t.unitCheckPerKilo
            : `${formatMoney(parsed.offer)} ${t.unitCheckAmbiguous}`;
          speakFn?.(prompt);
          return;
        }
        applyConfirmedFollowup(parsed.offer, speakFn);
        return;
      }

      if (parsed.kind === 'offer' && parsed.crop && parsed.quantity && parsed.offer) {
        if (parsed.needsUnitConfirmation) {
          setPendingUnitCheck({
            mode: 'offer',
            crop: parsed.crop,
            quantity: parsed.quantity,
            offer: parsed.offer,
            isPerKiloExplicit: parsed.isPerKiloExplicit
          });
          setTextFeedback(null);
          const prompt = parsed.isPerKiloExplicit
            ? t.unitCheckPerKilo
            : `${formatMoney(parsed.offer)} ${t.unitCheckAmbiguous}`;
          speakFn?.(prompt);
          return;
        }
        applyConfirmedOffer(parsed.crop, parsed.quantity, parsed.offer, speakFn);
        return;
      }

      if (parsed.kind === 'incomplete') {
        const nextPartial: PartialOfferState = {
          crop: parsed.crop,
          quantity: parsed.quantity,
          offer: parsed.offer,
          unit: parsed.unit,
          isPerKiloExplicit: parsed.isPerKiloExplicit
        };
        setPendingPartial(nextPartial);
        setPendingUnitCheck(null);
        setTextFeedback(null);
        const prompt = buildMissingPrompt(parsed);
        speakFn?.(prompt);
        return;
      }

      const isHello = parsed.kind === 'greeting';
      const reply = isHello
        ? `${t.description} (${DEMO_PHRASES[langKey][0].phrase})`
        : `${t.recognizedTitle}: "${trimmed}". ${t.missing}`;

      setPendingPartial(null);
      setPendingUnitCheck(null);
      setActiveDeal(null);
      setTextFeedback({
        badge: isHello ? 'HELLO' : 'TEXT',
        title: t.recognizedTitle,
        reply
      });
      speakFn?.(reply);
    },
    [
      activeDeal,
      applyConfirmedFollowup,
      applyConfirmedOffer,
      buildMissingPrompt,
      langKey,
      pendingPartial,
      t
    ]
  );

  const { voiceState, hint, provider, toggleListening, speak } = useVoiceAssistant({
    language,
    voiceOutputEnabled,
    getCurrentText: () => textInput,
    onTranscriptChange: setTextInput,
    onSpeechComplete: finalText => handleAnalyzeText(finalText, speak)
  });

  const handleSelectMissingCrop = (crop: CropKey) => {
    if (!pendingPartial) return;
    const merged: PartialOfferState = { ...pendingPartial, crop };
    if (merged.crop && merged.quantity && merged.offer) {
      if (merged.isPerKiloExplicit || merged.offer < 200) {
        setPendingPartial(null);
        setPendingUnitCheck({
          mode: 'offer',
          crop: merged.crop,
          quantity: merged.quantity,
          offer: merged.offer,
          isPerKiloExplicit: merged.isPerKiloExplicit
        });
        return;
      }
      applyConfirmedOffer(merged.crop, merged.quantity, merged.offer, speak);
      return;
    }
    setPendingPartial(merged);
  };

  const handleSaveSale = (final: number) => {
    if (!activeDeal) return;
    const record: SaleRecord = {
      crop: activeDeal.crop,
      quantity: activeDeal.quantity,
      initial: activeDeal.initial,
      final,
      date: new Date().toLocaleString(),
      difference: (final - activeDeal.initial) * activeDeal.quantity,
      marketName: activeDeal.market.marketName
    };
    setSales(prev => [record, ...prev]);
    speak(t.saved);
  };

  const missingList: string[] = [];
  if (pendingPartial) {
    if (!pendingPartial.crop) missingList.push(t.askCrop);
    else if (!pendingPartial.quantity) missingList.push(t.askQuantity);
    else if (!pendingPartial.offer) missingList.push(t.askPrice);
  }

  return (
    <main className="mx-auto max-w-[700px] px-4 pb-9 pt-4 sm:px-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#164c37] font-extrabold text-white">
            MW
          </div>
          <div>
            <h1 className="m-0 text-[19px] font-bold text-[#164c37]">Mandi Whisper</h1>
            <p className="m-0 text-xs text-[#69776f]">{t.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVoiceOutputEnabled(prev => !prev)}
            className="cursor-pointer rounded-xl border border-[#dfe5dd] bg-white px-2.5 py-2 text-xs font-semibold text-[#164c37]"
          >
            {voiceOutputEnabled ? `🔊 ${t.voiceOutOn}` : `🔇 ${t.voiceOutOff}`}
          </button>
          <select
            aria-label="Language"
            value={language}
            onChange={e => setLanguage(e.target.value as LanguageCode)}
            className="rounded-xl border border-[#dfe5dd] bg-white px-2.5 py-2 text-sm text-[#18251f]"
          >
            <option value="en-IN">English</option>
            <option value="ta-IN">தமிழ்</option>
            <option value="hi-IN">हिन्दी</option>
          </select>
        </div>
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

        <div className="mx-auto mt-4 max-w-[340px]">
          <label className="block text-left text-[11px] font-semibold uppercase tracking-wider text-[#cbdcd0]">
            {t.marketLabel}
            <select
              value={marketId}
              onChange={e => setMarketId(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-white/25 bg-[#103b2b] px-3 py-2 text-sm font-medium text-white"
            >
              {SAMPLE_MARKETS.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        </div>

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
            {t.voiceEngineLabel}:{' '}
            {provider === 'browser'
              ? 'Browser Speech API'
              : provider === 'whisper'
                ? 'Server Whisper API'
                : 'Text / Demo fallback'}
          </p>
        </div>

        <div className="my-5 text-[11px] tracking-[1.3px] text-[#cbdcd0]">{t.orDemo}</div>
        <div className="flex flex-wrap justify-center gap-2">
          {DEMO_PHRASES[langKey].map(item => (
            <button
              key={item.phrase}
              type="button"
              onClick={() => {
                setPendingPartial(null);
                setPendingUnitCheck(null);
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

      {pendingUnitCheck && (
        <section className="mt-4 rounded-[24px] border border-[#e7c48b] bg-[#fffaf0] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#ffedcf] px-3 py-1 text-xs font-extrabold text-[#88540e]">
              {t.unitCheckTitle.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() => setPendingUnitCheck(null)}
              className="cursor-pointer border-0 bg-transparent text-xs text-[#69776f] underline"
            >
              {t.cancelBtn}
            </button>
          </div>
          <p className="mt-3 text-base font-bold text-[#18251f]">
            {pendingUnitCheck.isPerKiloExplicit
              ? t.unitCheckPerKilo
              : `${formatMoney(pendingUnitCheck.offer)} ${t.unitCheckAmbiguous}`}
          </p>
          {!pendingUnitCheck.isPerKiloExplicit && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  if (pendingUnitCheck.mode === 'followup') {
                    applyConfirmedFollowup(pendingUnitCheck.offer, speak);
                  } else if (pendingUnitCheck.crop && pendingUnitCheck.quantity) {
                    applyConfirmedOffer(
                      pendingUnitCheck.crop,
                      pendingUnitCheck.quantity,
                      pendingUnitCheck.offer,
                      speak
                    );
                  }
                }}
                className="cursor-pointer rounded-xl bg-[#164c37] px-4 py-2.5 text-sm font-bold text-white"
              >
                {t.confirmQuintalBtn} ({formatMoney(pendingUnitCheck.offer)})
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingPartial(
                    pendingUnitCheck.mode === 'offer'
                      ? {
                          crop: pendingUnitCheck.crop,
                          quantity: pendingUnitCheck.quantity,
                          offer: null,
                          unit: 'quintal',
                          isPerKiloExplicit: false
                        }
                      : null
                  );
                  setPendingUnitCheck(null);
                  setTextInput('');
                  setTextFeedback({
                    badge: 'UNIT',
                    title: t.unitCheckTitle,
                    reply: t.enterQuintalPrompt
                  });
                  speak(t.enterQuintalPrompt);
                }}
                className="cursor-pointer rounded-xl border border-[#dfe5dd] bg-white px-4 py-2.5 text-sm font-semibold text-[#18251f]"
              >
                {t.itsPerKiloBtn}
              </button>
            </div>
          )}
        </section>
      )}

      {pendingPartial && (
        <section className="mt-4 rounded-[24px] border border-[#dfe5dd] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#ffedcf] px-3 py-1 text-xs font-extrabold text-[#88540e]">
              {t.missingTitle.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() => setPendingPartial(null)}
              className="cursor-pointer border-0 bg-transparent text-xs text-[#69776f] underline"
            >
              {t.cancelBtn}
            </button>
          </div>
          <p className="mt-3 text-lg font-bold text-[#18251f]">{missingList[0]}</p>
          <p className="mt-1 text-xs text-[#69776f]">
            {t.detectedSoFar}:{' '}
            {pendingPartial.crop ? CROP_NAMES[langKey][pendingPartial.crop] : '—'} ·{' '}
            {pendingPartial.quantity ? `${pendingPartial.quantity} ${t.unitLabel}` : '—'} ·{' '}
            {pendingPartial.offer ? formatMoney(pendingPartial.offer) : '—'}
          </p>
          {!pendingPartial.crop && (
            <div className="mt-3 flex flex-wrap gap-2">
              {ALL_CROPS.map(crop => (
                <button
                  key={crop}
                  type="button"
                  onClick={() => handleSelectMissingCrop(crop)}
                  className="cursor-pointer rounded-full border border-[#dfe5dd] bg-[#f7f7f1] px-3.5 py-2 text-sm font-semibold text-[#164c37] hover:bg-[#eef5e8]"
                >
                  {CROP_NAMES[langKey][crop]}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {textFeedback && !activeDeal && !pendingPartial && !pendingUnitCheck && (
        <section className="mt-4 rounded-[24px] border border-[#dfe5dd] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-[#e0f0d9] px-3 py-1.5 text-xs font-extrabold tracking-[1px] text-[#28623c]">
              {textFeedback.badge}
            </span>
            <span className="text-[10px] font-extrabold tracking-[0.6px] text-[#a17b30]">
              {t.sampleBadge}
            </span>
          </div>
          <h2 className="mb-1.5 mt-3 text-xl font-bold">{textFeedback.title}</h2>
          <p className="text-[17px] font-semibold leading-[1.4]">{textFeedback.reply}</p>
        </section>
      )}

      {activeDeal && (
        <OfferAnalysisCard
          deal={activeDeal}
          langKey={langKey}
          onReplayAdvice={msg => speak(msg, true)}
          onSaveSale={handleSaveSale}
          onResetDeal={() => {
            setActiveDeal(null);
            setPendingPartial(null);
            setPendingUnitCheck(null);
            setTextInput('');
          }}
        />
      )}

      <SalesLog
        sales={sales}
        langKey={langKey}
        onClearSales={() => setSales([])}
      />

      <footer className="px-1 pt-3 text-center text-xs text-[#69776f]">
        <p className="my-2">{t.footerDisclaimer1}</p>
        <p className="my-2">{t.footerDisclaimer2}</p>
      </footer>
    </main>
  );
}

export default App;
