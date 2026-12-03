import React from 'react';
import { CATEGORIES, EXPENSE_CATEGORIES } from '../data/defaultData';
import { BudgetLimits, ExpenseCategoryId } from '../types/finance';
import { formatEuro } from '../utils/formatters';
import { CategoryIconBadge } from './CategoryIcon';

interface BudgetProgressSectionProps {
  budgets: BudgetLimits;
  spentByCategory: Record<ExpenseCategoryId, number>;
  onOpenBudgets: () => void;
}

export const BudgetProgressSection: React.FC<BudgetProgressSectionProps> = ({
  budgets,
  spentByCategory,
  onOpenBudgets,
}) => {
  const totalBudget = EXPENSE_CATEGORIES.reduce(
    (sum, c) => sum + (budgets[c.id as ExpenseCategoryId] || 0),
    0
  );
  const totalSpent = EXPENSE_CATEGORIES.reduce(
    (sum, c) => sum + (spentByCategory[c.id as ExpenseCategoryId] || 0),
    0
  );
  const remaining = totalBudget - totalSpent;

  const sortedCategories = [...EXPENSE_CATEGORIES].sort((a, b) => {
    const spentA = spentByCategory[a.id as ExpenseCategoryId] || 0;
    const spentB = spentByCategory[b.id as ExpenseCategoryId] || 0;
    return spentB - spentA;
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-sm font-semibold text-slate-100">
          Monatsbudget & Limits
        </h2>
        <button
          type="button"
          onClick={onOpenBudgets}
          className="min-h-[36px] px-2 -mr-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap shrink-0"
        >
          Limits anpassen
        </button>
      </div>

      {/* Left to spend vs Monthly budget + multi-segment bar */}
      <div className="pb-4 border-b border-white/[0.06]">
        <div className="flex items-end justify-between gap-4 mb-3">
          <div>
            <span className="block text-xs text-slate-400">
              {remaining >= 0 ? 'Noch verfügbar' : 'Budget überschritten'}
            </span>
            <span
              className={`text-xl font-bold tracking-tight tabular-nums ${
                remaining >= 0 ? 'text-white' : 'text-rose-400'
              }`}
            >
              {formatEuro(Math.abs(remaining), false)}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-xs text-slate-400">Monatsbudget</span>
            <span className="text-xl font-bold tracking-tight text-white tabular-nums">
              {formatEuro(totalBudget, false)}
            </span>
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-[#090B10] overflow-hidden flex">
          {sortedCategories.map((cat) => {
            const spent = spentByCategory[cat.id as ExpenseCategoryId] || 0;
            if (spent <= 0 || totalBudget <= 0) return null;
            const widthPct = Math.min(100, (spent / Math.max(totalBudget, totalSpent)) * 100);
            return (
              <div
                key={cat.id}
                style={{ width: `${widthPct}%`, backgroundColor: cat.color }}
                className="h-full border-r border-[#11151E] last:border-r-0"
                title={`${cat.shortLabel}: ${formatEuro(spent, false)}`}
              />
            );
          })}
        </div>
      </div>

      {/* Clean category rows */}
      <div className="divide-y divide-white/[0.06]">
        {sortedCategories.slice(0, 4).map((cat) => {
          const catId = cat.id as ExpenseCategoryId;
          const spent = spentByCategory[catId] || 0;
          const limit = budgets[catId] || 0;
          const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
          const left = limit - spent;
          const over = left < 0;
          const meta = CATEGORIES[catId];

          return (
            <div key={catId} className="py-3.5 flex items-center gap-3.5">
              <CategoryIconBadge category={catId} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-sm font-medium text-slate-200 truncate">
                    {meta.shortLabel}
                  </span>
                  <span className="text-sm font-semibold text-white tabular-nums shrink-0">
                    {formatEuro(spent, false)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 rounded-full bg-[#090B10] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: over ? '#FB7185' : meta.color,
                      }}
                    />
                  </div>
                  <span
                    className={`text-xs tabular-nums shrink-0 ${
                      over ? 'text-rose-400 font-medium' : 'text-slate-500'
                    }`}
                  >
                    {over
                      ? `Über ${formatEuro(Math.abs(left), false)}`
                      : `Rest ${formatEuro(left, false)}`}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
