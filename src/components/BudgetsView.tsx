import React, { useMemo } from 'react';
import { EXPENSE_CATEGORIES } from '../data/defaultData';
import { BudgetLimits, ExpenseCategoryId, Transaction } from '../types/finance';
import { formatCompactMonthLabel, formatEuro, formatPercent } from '../utils/formatters';
import { CategoryIconBadge } from './CategoryIcon';

interface BudgetsViewProps {
  selectedMonth: string;
  budgets: BudgetLimits;
  transactions: Transaction[];
  onUpdateBudget: (category: ExpenseCategoryId, limit: number) => void;
}

export const BudgetsView: React.FC<BudgetsViewProps> = ({
  selectedMonth,
  budgets,
  transactions,
  onUpdateBudget,
}) => {
  const spentByCategory = useMemo(() => {
    const map: Record<ExpenseCategoryId, number> = {
      wohnen: 0,
      lebensmittel: 0,
      mobilitaet: 0,
      abos: 0,
      freizeit: 0,
      gesundheit: 0,
      sonstiges: 0,
    };
    for (const tx of transactions) {
      if (tx.type === 'expense' && tx.date.startsWith(selectedMonth) && tx.category in map) {
        map[tx.category as ExpenseCategoryId] += tx.amount;
      }
    }
    return map;
  }, [transactions, selectedMonth]);

  const totalBudget = EXPENSE_CATEGORIES.reduce(
    (sum, c) => sum + (budgets[c.id as ExpenseCategoryId] || 0),
    0
  );
  const totalSpent = EXPENSE_CATEGORIES.reduce(
    (sum, c) => sum + (spentByCategory[c.id as ExpenseCategoryId] || 0),
    0
  );
  const remaining = totalBudget - totalSpent;
  const usagePct = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div className="space-y-4">
      <section className="bg-[#11151E] border border-white/[0.07] rounded-3xl p-5 sm:p-6">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Monatsbudget · {formatCompactMonthLabel(selectedMonth)}
            </p>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
                {formatEuro(totalSpent, false)}
              </span>
              <span className="text-xs sm:text-sm text-slate-400 tabular-nums">
                / {formatEuro(totalBudget, false)} ({formatPercent(usagePct, 0)})
              </span>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="block text-xs text-slate-400">
              {remaining >= 0 ? 'Verfügbar' : 'Überzogen'}
            </span>
            <span
              className={`text-lg sm:text-xl font-bold tabular-nums ${
                remaining >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatEuro(Math.abs(remaining), false)}
            </span>
          </div>
        </div>

        <div className="h-3 w-full rounded-full bg-[#090B10] overflow-hidden flex">
          {EXPENSE_CATEGORIES.map((cat) => {
            const spent = spentByCategory[cat.id as ExpenseCategoryId] || 0;
            if (spent <= 0 || totalBudget <= 0) return null;
            const widthPct = Math.min(100, (spent / Math.max(totalBudget, totalSpent)) * 100);
            return (
              <div
                key={cat.id}
                style={{ width: `${widthPct}%`, backgroundColor: cat.color }}
                className="h-full border-r border-[#11151E] last:border-r-0"
              />
            );
          })}
        </div>
      </section>

      <section className="bg-[#11151E] border border-white/[0.07] rounded-3xl divide-y divide-white/[0.06]">
        {EXPENSE_CATEGORIES.map((cat) => {
          const catId = cat.id as ExpenseCategoryId;
          const limit = budgets[catId] || 0;
          const spent = spentByCategory[catId] || 0;
          const left = limit - spent;
          const over = left < 0;
          const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;

          return (
            <div key={catId} className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CategoryIconBadge category={catId} size="md" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100 truncate">
                      {cat.label}
                    </div>
                    <div
                      className={`text-xs tabular-nums ${
                        over ? 'text-rose-400 font-medium' : 'text-slate-400'
                      }`}
                    >
                      {over
                        ? `Über Budget: ${formatEuro(Math.abs(left), false)}`
                        : `Rest ${formatEuro(left, false)}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <label htmlFor={`budget-${catId}`} className="sr-only">
                    Limit für {cat.label}
                  </label>
                  <input
                    id={`budget-${catId}`}
                    type="number"
                    min={0}
                    step={10}
                    value={limit}
                    onChange={(e) => {
                      const next = Math.max(0, Number(e.target.value) || 0);
                      onUpdateBudget(catId, next);
                    }}
                    className="w-24 min-h-[44px] px-3 py-2 text-sm font-semibold text-right tabular-nums bg-[#090B10] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-500"
                  />
                  <span className="text-xs text-slate-500">€</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 rounded-full bg-[#090B10] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: over ? '#FB7185' : cat.color,
                    }}
                  />
                </div>
                <span className="text-xs text-slate-400 tabular-nums shrink-0">
                  {formatEuro(spent, false)}
                </span>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
