import React, { useMemo, useState } from 'react';
import { CATEGORIES } from '../data/defaultData';
import { CategoryId, ExpenseCategoryId } from '../types/finance';
import { formatEuro, formatPercent } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

export interface DonutSlice {
  category: ExpenseCategoryId;
  amount: number;
  percentage: number;
  color: string;
  label: string;
  shortLabel: string;
}

interface ExpenseDonutChartProps {
  slices: DonutSlice[];
  totalExpenses: number;
  selectedCategory: CategoryId | null;
  onSelectCategory: (category: CategoryId | null) => void;
}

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

export const ExpenseDonutChart: React.FC<ExpenseDonutChartProps> = ({
  slices,
  totalExpenses,
  selectedCategory,
  onSelectCategory,
}) => {
  const [hoveredCategory, setHoveredCategory] = useState<CategoryId | null>(null);

  const activeCategory = hoveredCategory ?? selectedCategory;
  const activeSlice = slices.find((s) => s.category === activeCategory) ?? null;

  const computedArcs = useMemo(() => {
    if (totalExpenses <= 0 || slices.length === 0) return [];
    const cx = 140;
    const cy = 140;
    const innerR = 72;
    const outerR = 118;
    const midR = (innerR + outerR) / 2;
    const gap = slices.length > 1 ? 0.022 : 0;

    let currentAngle = -Math.PI / 2;
    return slices.map((slice) => {
      const sweep = (slice.amount / totalExpenses) * Math.PI * 2;
      const start = currentAngle + gap / 2;
      const end = Math.max(start + 0.01, currentAngle + sweep - gap / 2);
      const midAngle = (start + end) / 2;
      currentAngle += sweep;

      const iconPos = polarToCartesian(cx, cy, midR, midAngle);
      const showIcon = sweep >= 0.34;
      const isActive = activeCategory === slice.category;
      const isDimmed = activeCategory !== null && !isActive;

      const path = createDonutArcPath(
        cx,
        cy,
        innerR,
        isActive ? outerR + 4 : outerR,
        start,
        end
      );

      return {
        ...slice,
        path,
        iconPos,
        showIcon,
        isActive,
        isDimmed,
      };
    });
  }, [slices, totalExpenses, activeCategory]);

  if (totalExpenses <= 0 || slices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-40 h-40 rounded-full border-[18px] border-slate-100 dark:border-slate-800/80 flex items-center justify-center">
          <span className="text-sm font-medium text-slate-400">0,00 €</span>
        </div>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Keine Ausgaben in diesem Monat erfasst.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 lg:gap-8">
      <div className="relative w-[240px] h-[240px] sm:w-[256px] sm:h-[256px] shrink-0">
        <svg viewBox="0 0 280 280" className="w-full h-full overflow-visible" role="img" aria-label="Ausgabenverteilung nach Kategorien">
          {computedArcs.map((arc) => (
            <g
              key={arc.category}
              className="cursor-pointer transition-opacity duration-150"
              style={{ opacity: arc.isDimmed ? 0.32 : 1 }}
              onMouseEnter={() => setHoveredCategory(arc.category)}
              onMouseLeave={() => setHoveredCategory(null)}
              onClick={() =>
                onSelectCategory(selectedCategory === arc.category ? null : arc.category)
              }
            >
              <path
                d={arc.path}
                fill={arc.color}
                className="transition-all duration-150"
              />
              {arc.showIcon && (
                <foreignObject
                  x={arc.iconPos.x - 10}
                  y={arc.iconPos.y - 10}
                  width={20}
                  height={20}
                  className="pointer-events-none"
                >
                  <div className="w-5 h-5 flex items-center justify-center text-white">
                    <CategoryIcon category={arc.category} size={15} strokeWidth={1.85} />
                  </div>
                </foreignObject>
              )}
            </g>
          ))}
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-6 text-center">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate max-w-[125px]">
            {activeSlice ? activeSlice.shortLabel : 'Gesamt'}
          </span>
          <span className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
            {formatEuro(activeSlice ? activeSlice.amount : totalExpenses, false)}
          </span>
          {activeSlice && (
            <span className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {formatPercent(activeSlice.percentage, 1)}
            </span>
          )}
        </div>
      </div>

      {/* Clean Legend */}
      <div className="w-full flex-1 divide-y divide-slate-100 dark:divide-slate-800/80">
        {slices.map((slice) => {
          const isSelected = selectedCategory === slice.category;
          const meta = CATEGORIES[slice.category];
          return (
            <button
              key={slice.category}
              type="button"
              onMouseEnter={() => setHoveredCategory(slice.category)}
              onMouseLeave={() => setHoveredCategory(null)}
              onClick={() => onSelectCategory(isSelected ? null : slice.category)}
              className={`w-full flex items-center justify-between py-2.5 px-2 -mx-2 rounded-lg text-left transition-colors duration-150 ${
                isSelected
                  ? 'bg-slate-100/90 dark:bg-slate-800/70'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: meta.color }}
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                  {slice.shortLabel}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-2">
                <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums w-12 text-right">
                  {formatPercent(slice.percentage, 0)}
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums min-w-[74px] text-right">
                  {formatEuro(slice.amount, false)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
