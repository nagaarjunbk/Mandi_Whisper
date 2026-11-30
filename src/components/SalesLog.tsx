import { useState } from 'react';
import { CROP_NAMES, TRANSLATIONS } from '../data/crops';
import { formatMoney } from '../lib/negotiation';
import type { LangKey, SaleRecord } from '../types/mandi';

interface SalesLogProps {
  sales: SaleRecord[];
  langKey: LangKey;
  onClearSales: () => void;
}

export function SalesLog({ sales, langKey, onClearSales }: SalesLogProps) {
  const t = TRANSLATIONS[langKey];
  const [confirmingClear, setConfirmingClear] = useState(false);

  const totalDifference = sales.reduce((sum, row) => sum + row.difference, 0);

  return (
    <section className="mt-4 rounded-[24px] border border-[#dfe5dd] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="m-0 text-lg font-bold">{t.salesLogTitle}</h2>
          <p className="my-0.5 text-xs text-[#69776f]">{t.savedOnDevice}</p>
        </div>
        {sales.length > 0 &&
          (confirmingClear ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearSales();
                  setConfirmingClear(false);
                }}
                className="cursor-pointer rounded-lg bg-[#f9d7d2] px-2.5 py-1.5 text-xs font-bold text-[#8b261a]"
              >
                {t.confirmClearBtn}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="cursor-pointer rounded-lg border border-[#dfe5dd] bg-white px-2.5 py-1.5 text-xs text-[#69776f]"
              >
                {t.cancelBtn}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="cursor-pointer border-0 bg-transparent text-sm text-[#69776f] underline"
            >
              {t.clearBtn}
            </button>
          ))}
      </div>

      {sales.length === 0 ? (
        <div className="py-4 text-sm text-[#69776f]">{t.emptySales}</div>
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
                    {CROP_NAMES[langKey][item.crop] || item.crop} · {item.quantity || 0} {t.unitLabel}
                  </strong>
                  <small className="block text-[#69776f]">
                    {item.date} · {formatMoney(item.initial)} → {formatMoney(item.final)} / {t.unitLabel}
                    {item.marketName ? ` · ${item.marketName}` : ''}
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
            <span className="block text-xs text-[#69776f]">{t.diffTotalLabel}</span>
            <strong className="text-[22px] text-[#164c37]">
              {totalDifference >= 0 ? '+' : ''}
              {formatMoney(totalDifference)}
            </strong>
            <small className="block text-xs text-[#69776f]">{t.notVerifiedIncome}</small>
          </div>
        </>
      )}
    </section>
  );
}
