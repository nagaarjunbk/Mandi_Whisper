import { useState } from 'react';
import { CROP_NAMES, TRANSLATIONS } from '../data/crops';
import { buildAdviceText, formatMoney } from '../lib/negotiation';
import type { ActiveDeal, LangKey } from '../types/mandi';

const VERDICT_BADGE_STYLES = {
  low: 'bg-[#f9d7d2] text-[#8b261a]',
  below: 'bg-[#ffedcf] text-[#88540e]',
  fair: 'bg-[#e0f0d9] text-[#28623c]',
  good: 'bg-[#c9edcf] text-[#155c30]'
};

interface OfferAnalysisCardProps {
  deal: ActiveDeal;
  langKey: LangKey;
  onReplayAdvice: (text: string) => void;
  onSaveSale: (finalPrice: number) => void;
  onResetDeal: () => void;
}

export function OfferAnalysisCard({
  deal,
  langKey,
  onReplayAdvice,
  onSaveSale,
  onResetDeal
}: OfferAnalysisCardProps) {
  const t = TRANSLATIONS[langKey];
  const [showCloseForm, setShowCloseForm] = useState(false);
  const [finalPrice, setFinalPrice] = useState('');
  const [priceError, setPriceError] = useState('');

  const previousStage =
    deal.stages.length >= 2 ? deal.stages[deal.stages.length - 2] : undefined;
  const adviceText = buildAdviceText(
    deal.verdict,
    deal.counter,
    langKey,
    previousStage?.offer,
    deal.offer
  );

  const markerLeft = Math.max(
    0,
    Math.min(
      100,
      ((deal.offer - deal.market.min) / (deal.market.max - deal.market.min)) * 100
    )
  );

  const handleConfirmSave = () => {
    const parsed = Number(finalPrice);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setPriceError(t.invalidFinalPrice);
      return;
    }
    setPriceError('');
    setShowCloseForm(false);
    onSaveSale(parsed);
  };

  return (
    <section className="mt-4 rounded-[24px] border border-[#dfe5dd] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-extrabold tracking-[1px] ${
            VERDICT_BADGE_STYLES[deal.verdict]
          }`}
        >
          {t[deal.verdict].toUpperCase()}
        </span>
        <span className="text-[10px] font-extrabold tracking-[0.6px] text-[#a17b30]">
          {t.sampleBadge}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="m-0 text-xl font-bold">
            {t.title} · {CROP_NAMES[langKey][deal.crop]} ({deal.quantity} {t.unitLabel})
          </h2>
          <p className="mt-1 text-xs text-[#69776f]">
            {t.marketLabel}: {deal.market.marketName} · {t.reportedLabel}: {deal.market.reportedAt}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onReplayAdvice(adviceText)}
          className="cursor-pointer rounded-full border border-[#dfe5dd] bg-[#f7f7f1] px-3 py-1.5 text-xs font-semibold text-[#164c37] hover:bg-[#eef5e8]"
        >
          🔊 {t.replayVoice}
        </button>
      </div>

      {deal.freshnessWarning && (
        <div className="mt-3 rounded-xl border border-[#e7c48b] bg-[#fff7e8] px-3 py-2 text-xs text-[#88540e]">
          Market reference age: {deal.freshnessWarning}
        </div>
      )}

      <p className="mt-3 text-[19px] font-bold leading-[1.35]">{adviceText}</p>

      <div className="my-5 grid grid-cols-3 gap-2">
        <div className="rounded-[13px] bg-[#f5f7f3] px-2.5 py-3">
          <small className="block text-[11px] text-[#69776f]">{t.buyerOfferLabel}</small>
          <strong className="mt-1 block text-[17px]">{formatMoney(deal.offer)}</strong>
        </div>
        <div className="rounded-[13px] bg-[#f5f7f3] px-2.5 py-3">
          <small className="block text-[11px] text-[#69776f]">{t.modalLabel}</small>
          <strong className="mt-1 block text-[17px]">{formatMoney(deal.market.modal)}</strong>
        </div>
        <div className="rounded-[13px] bg-[#f5f7f3] px-2.5 py-3">
          <small className="block text-[11px] text-[#69776f]">{t.rangeLabel}</small>
          <strong className="mt-1 block text-[17px]">
            {formatMoney(deal.market.min)}–{formatMoney(deal.market.max)}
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
        <small className="block text-[11px] text-[#69776f]">{t.counterLabel}</small>
        <strong className="mt-1 block text-[25px] text-[#164c37]">
          {formatMoney(deal.counter)} / {t.unitLabel}
        </strong>
        <p className="mt-1 text-[13px] text-[#69776f]">{t.confirm}</p>
      </div>

      {deal.stages.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#dfe5dd] bg-[#f7f7f1] p-3">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#69776f]">
            {t.timelineTitle}
          </div>
          <div className="space-y-1.5 text-sm">
            {deal.stages.map((s, idx) => (
              <div key={`${s.stage}-${idx}`} className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#18251f]">
                  {s.stage} ({s.timestamp})
                </span>
                <span className="text-[#69776f]">
                  {t.offerWord} {formatMoney(s.offer)} → {t.askWord} {formatMoney(s.counter)}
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
            setPriceError('');
            setFinalPrice(String(deal.offer));
          }}
          className="flex-1 cursor-pointer rounded-[13px] bg-[#d9f36a] px-4 py-3.5 font-bold text-[#103b2b]"
        >
          {t.soldBtn}
        </button>
        <button
          type="button"
          onClick={onResetDeal}
          className="cursor-pointer rounded-[13px] border border-[#dfe5dd] bg-[#f7f7f1] px-4 py-3.5 text-sm font-semibold text-[#18251f]"
        >
          {t.newDealBtn}
        </button>
      </div>

      {showCloseForm && (
        <div className="mt-3.5 rounded-[15px] bg-[#f7f7f1] p-3.5">
          <label className="block text-[13px] font-bold">
            {t.finalPriceLabel}
            <input
              type="number"
              inputMode="decimal"
              value={finalPrice}
              onChange={e => {
                setFinalPrice(e.target.value);
                setPriceError('');
              }}
              placeholder={t.finalPricePlaceholder}
              className="my-2 block w-full rounded-xl border border-[#dfe5dd] bg-white p-3 font-normal"
            />
          </label>
          {priceError && <p className="mb-2 text-xs font-semibold text-[#8b261a]">{priceError}</p>}
          <button
            type="button"
            onClick={handleConfirmSave}
            className="w-full cursor-pointer rounded-[13px] bg-[#d9f36a] px-4 py-3 font-bold text-[#103b2b]"
          >
            {t.saveSaleBtn}
          </button>
        </div>
      )}
    </section>
  );
}
