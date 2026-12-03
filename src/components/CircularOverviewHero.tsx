import React, { useMemo, useState } from 'react';
import { CATEGORIES } from '../data/defaultData';
import { CategoryId } from '../types/finance';
import { formatEuro, formatPercent, formatSignedEuro } from '../utils/formatters';
import { AppleSummaryGlyph, CategoryIcon } from './CategoryIcon';
import { DonutSlice } from './ExpenseDonutChart';
import { MonthlySavingsPoint, SavingsTrendChart } from './SavingsTrendChart';

interface CircularOverviewHeroProps {
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  income: number;
  expenses: number;
  invested: number;
  totalSaved: number;
  savingsRate: number;
  cumulativeSavings: number;
  expenseSlices: DonutSlice[];
  monthlySeries: MonthlySavingsPoint[];
  onFilterCategoryInLedger?: (category: CategoryId) => void;
}

type RingSegment = {
  id: string;
  label: string;
  amount: number;
  percentage: number;
  color: string;
  kind: 'cash' | 'invested' | 'expense' | 'category';
  categoryId?: CategoryId;
};

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

function createDonutArcPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number
): string {
  const outerStart = polarToCartesian(cx, cy, outerR, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArcFlag} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export const CircularOverviewHero: React.FC<CircularOverviewHeroProps> = ({
  selectedMonth,
  onSelectMonth,
  income,
  expenses,
  invested,
  totalSaved,
  savingsRate,
  cumulativeSavings,
  expenseSlices,
  monthlySeries,
}) => {
  const [viewMode, setViewMode] = useState<'overview' | 'expenses' | 'trend'>('overview');
  const [activeId, setActiveId] = useState<string | null>(null);

  const overviewSegments: RingSegment[] = useMemo(() => {
    const cashLeft = Math.max(0, income - expenses - invested);
    const totalBase = Math.max(income, expenses + invested + cashLeft, 1);

    const segs: RingSegment[] = [];
    if (cashLeft > 0) {
      segs.push({
        id: 'cash',
        label: 'Bar-Ersparnis',
        amount: cashLeft,
        percentage: (cashLeft / totalBase) * 100,
        color: '#10B981',
        kind: 'cash',
      });
    }
    if (invested > 0) {
      segs.push({
        id: 'invested',
        label: 'Investiert',
        amount: invested,
        percentage: (invested / totalBase) * 100,
        color: '#3B82F6',
        kind: 'invested',
      });
    }
    if (expenses > 0) {
      segs.push({
        id: 'expenses',
        label: 'Ausgaben',
        amount: expenses,
        percentage: (expenses / totalBase) * 100,
        color: '#6366F1',
        kind: 'expense',
      });
    }
    return segs;
  }, [income, expenses, invested]);

  const expenseSegments: RingSegment[] = useMemo(() => {
    return expenseSlices.map((s) => ({
      id: s.category,
      label: s.shortLabel,
      amount: s.amount,
      percentage: s.percentage,
      color: s.color,
      kind: 'category',
      categoryId: s.category,
    }));
  }, [expenseSlices]);

  const currentSegments = viewMode === 'overview' ? overviewSegments : expenseSegments;
  const ringTotal = currentSegments.reduce((s, seg) => s + seg.amount, 0);
  const activeSegment = currentSegments.find((s) => s.id === activeId) ?? null;

  const computedArcs = useMemo(() => {
    if (ringTotal <= 0 || currentSegments.length === 0) return [];
    const cx = 140;
    const cy = 140;
    const innerR = 78;
    const outerR = 122;
    const midR = (innerR + outerR) / 2;
    const gap = currentSegments.length > 1 ? 0.032 : 0;

    let currentAngle = -Math.PI / 2;
    return currentSegments.map((seg) => {
      const sweep = (seg.amount / ringTotal) * Math.PI * 2;
      const start = currentAngle + gap / 2;
      const end = Math.max(start + 0.01, currentAngle + sweep - gap / 2);
      const midAngle = (start + end) / 2;
      currentAngle += sweep;

      const iconPos = polarToCartesian(cx, cy, midR, midAngle);
      const showIcon = sweep >= 0.34;
      const isActive = activeId === seg.id;
      const isDimmed = activeId !== null && !isActive;

      const path = createDonutArcPath(
        cx,
        cy,
        innerR,
        isActive ? outerR + 4 : outerR,
        start,
        end
      );

      return {
        ...seg,
        path,
        iconPos,
        showIcon,
        isActive,
        isDimmed,
      };
    });
  }, [currentSegments, ringTotal, activeId]);

  const renderSegmentIcon = (seg: RingSegment) => {
    if (seg.kind === 'category' && seg.categoryId) {
      return <CategoryIcon category={seg.categoryId} size={16} strokeWidth={1.85} />;
    }
    if (seg.kind === 'invested') {
      return <AppleSummaryGlyph kind="investment" size={16} />;
    }
    if (seg.kind === 'cash') {
      return <AppleSummaryGlyph kind="cash" size={16} />;
    }
    return <AppleSummaryGlyph kind="expense" size={16} />;
  };

  return (
    <section className="bg-[#11151E] border border-white/[0.07] rounded-3xl p-5 sm:p-6">
      {/* Compact Mode Switcher */}
      <div className="flex justify-center mb-5">
        <div className="flex items-center gap-1 p-1 bg-[#090B10] border border-white/[0.06] rounded-xl w-full max-w-[300px]">
          {(
            [
              { id: 'overview', label: 'Gesamt' },
              { id: 'expenses', label: 'Ausgaben' },
              { id: 'trend', label: 'Trend' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setViewMode(tab.id);
                setActiveId(null);
              }}
              className={`flex-1 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                viewMode === tab.id
                  ? 'bg-[#1B2230] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'trend' ? (
        <SavingsTrendChart
          data={monthlySeries}
          selectedMonth={selectedMonth}
          onSelectMonth={onSelectMonth}
        />
      ) : (
        <div className="flex flex-col md:flex-row items-center justify-center md:justify-between gap-6">
          {/* Circular Ring Hero */}
          <div className="relative w-[244px] h-[244px] sm:w-[264px] sm:h-[264px] shrink-0 mx-auto md:mx-0">
            {ringTotal <= 0 ? (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-44 h-44 rounded-full border-[18px] border-slate-800/80 flex flex-col items-center justify-center">
                  <span className="text-xs text-slate-400">Keine Daten</span>
                  <span className="text-lg font-bold text-slate-200 tabular-nums mt-0.5">0 €</span>
                </div>
              </div>
            ) : (
              <>
                <svg
                  viewBox="0 0 280 280"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label="Kreisförmiges Finanz-Dashboard"
                >
                  {computedArcs.map((arc) => (
                    <g
                      key={arc.id}
                      className="cursor-pointer transition-opacity duration-150"
                      style={{ opacity: arc.isDimmed ? 0.3 : 1 }}
                      onMouseEnter={() => setActiveId(arc.id)}
                      onMouseLeave={() => setActiveId(null)}
                      onClick={() => setActiveId((prev) => (prev === arc.id ? null : arc.id))}
                    >
                      <path d={arc.path} fill={arc.color} className="transition-all duration-150" />
                      {arc.showIcon && (
                        <foreignObject
                          x={arc.iconPos.x - 10}
                          y={arc.iconPos.y - 10}
                          width={20}
                          height={20}
                          className="pointer-events-none"
                        >
                          <div className="w-5 h-5 flex items-center justify-center text-white">
                            {renderSegmentIcon(arc)}
                          </div>
                        </foreignObject>
                      )}
                    </g>
                  ))}
                </svg>

                {/* Center Readout */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-7 text-center">
                  {activeSegment ? (
                    <>
                      <span className="text-xs font-medium text-slate-400 truncate max-w-[130px]">
                        {activeSegment.label}
                      </span>
                      <span className="mt-0.5 text-2xl font-bold tracking-tight text-white tabular-nums">
                        {formatEuro(activeSegment.amount, false)}
                      </span>
                      <span className="mt-0.5 text-xs font-medium text-slate-400 tabular-nums">
                        {formatPercent(activeSegment.percentage, 1)}
                      </span>
                    </>
                  ) : viewMode === 'overview' ? (
                    <>
                      <span className="text-[11px] font-medium text-slate-400">
                        Monatliche Ersparnis
                      </span>
                      <span
                        className={`mt-0.5 text-2xl font-bold tracking-tight tabular-nums ${
                          totalSaved >= 0 ? 'text-white' : 'text-rose-400'
                        }`}
                      >
                        {formatSignedEuro(totalSaved, false)}
                      </span>
                      <span className="mt-1 text-[11px] font-medium text-emerald-400 tabular-nums">
                        {formatPercent(Math.max(0, savingsRate), 0)} Sparquote
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                        Gesamt {formatEuro(cumulativeSavings, false)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xs font-medium text-slate-400">Ausgaben</span>
                      <span className="mt-0.5 text-2xl font-bold tracking-tight text-white tabular-nums">
                        {formatEuro(expenses, false)}
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-500">
                        {expenseSlices.length} Kategorien
                      </span>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Clean Ring Breakdown List */}
          <div className="w-full md:flex-1 divide-y divide-white/[0.06]">
            {currentSegments.map((seg) => {
              const isSelected = activeId === seg.id;
              const catMeta = seg.categoryId ? CATEGORIES[seg.categoryId] : null;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onMouseEnter={() => setActiveId(seg.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onClick={() => setActiveId((prev) => (prev === seg.id ? null : seg.id))}
                  className={`w-full min-h-[44px] flex items-center justify-between py-2.5 px-2.5 -mx-2.5 rounded-xl text-left transition-colors ${
                    isSelected ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: catMeta ? catMeta.color : seg.color }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium text-slate-200 truncate">
                      {seg.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    <span className="text-xs text-slate-500 tabular-nums w-11 text-right">
                      {formatPercent(seg.percentage, 0)}
                    </span>
                    <span className="text-sm font-semibold text-white tabular-nums min-w-[72px] text-right">
                      {formatEuro(seg.amount, false)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
