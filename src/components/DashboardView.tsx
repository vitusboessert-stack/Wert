import React, { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../data/defaultData';
import {
  ActiveView,
  BudgetLimits,
  ExpenseCategoryId,
  Transaction,
  TransactionType,
} from '../types/finance';
import { formatEuro, formatPercent } from '../utils/formatters';
import { BudgetProgressSection } from './BudgetProgressSection';
import { AppleSummaryGlyph } from './CategoryIcon';
import { CircularOverviewHero } from './CircularOverviewHero';
import { DonutSlice } from './ExpenseDonutChart';
import { MonthlySavingsPoint } from './SavingsTrendChart';

interface DashboardViewProps {
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  transactions: Transaction[];
  budgets: BudgetLimits;
  monthlySeries: MonthlySavingsPoint[];
  onNavigate: (view: ActiveView, typeFilter?: 'all' | TransactionType) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  selectedMonth,
  onSelectMonth,
  transactions,
  budgets,
  monthlySeries,
  onNavigate,
}) => {
  const monthTransactions = useMemo(() => {
    return transactions.filter((t) => t.date.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  const { income, expenses, invested, totalSaved, savingsRate, totalBudget, incomeCount, expenseCount, investCount } =
    useMemo(() => {
      let inc = 0;
      let exp = 0;
      let inv = 0;
      let iCount = 0;
      let eCount = 0;
      let invCount = 0;
      for (const tx of monthTransactions) {
        if (tx.type === 'income') {
          inc += tx.amount;
          iCount++;
        } else if (tx.type === 'expense') {
          exp += tx.amount;
          eCount++;
        } else if (tx.type === 'investment') {
          inv += tx.amount;
          invCount++;
        }
      }
      const saved = inc - exp;
      const rate = inc > 0 ? (saved / inc) * 100 : 0;
      const bTotal = EXPENSE_CATEGORIES.reduce(
        (sum, c) => sum + (budgets[c.id as ExpenseCategoryId] || 0),
        0
      );
      return {
        income: inc,
        expenses: exp,
        invested: inv,
        totalSaved: saved,
        savingsRate: rate,
        totalBudget: bTotal,
        incomeCount: iCount,
        expenseCount: eCount,
        investCount: invCount,
      };
    }, [monthTransactions, budgets]);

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
    for (const tx of monthTransactions) {
      if (tx.type === 'expense' && tx.category in map) {
        map[tx.category as ExpenseCategoryId] += tx.amount;
      }
    }
    return map;
  }, [monthTransactions]);

  const expenseSlices: DonutSlice[] = useMemo(() => {
    if (expenses <= 0) return [];
    return EXPENSE_CATEGORIES.map((cat) => {
      const amt = spentByCategory[cat.id as ExpenseCategoryId] || 0;
      return {
        category: cat.id as ExpenseCategoryId,
        amount: amt,
        percentage: (amt / expenses) * 100,
        color: cat.color,
        label: cat.label,
        shortLabel: cat.shortLabel,
      };
    })
      .filter((s) => s.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [spentByCategory, expenses]);

  const currentCumulativeSavings = useMemo(() => {
    const point = monthlySeries.find((p) => p.yearMonth === selectedMonth);
    return point ? point.cumulativeSavings : 0;
  }, [monthlySeries, selectedMonth]);

  const budgetUsagePct = totalBudget > 0 ? (expenses / totalBudget) * 100 : 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Directly at the top: Circular Overall Dashboard */}
      <CircularOverviewHero
        selectedMonth={selectedMonth}
        onSelectMonth={onSelectMonth}
        income={income}
        expenses={expenses}
        invested={invested}
        totalSaved={totalSaved}
        savingsRate={savingsRate}
        cumulativeSavings={currentCumulativeSavings}
        expenseSlices={expenseSlices}
        monthlySeries={monthlySeries}
      />

      {/* Directly below the circle: Clean Einkommen, Ausgaben, Investiert */}
      <section aria-label="Monatsübersicht" className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Einkommen */}
        <button
          type="button"
          onClick={() => onNavigate('transactions', 'income')}
          className="w-full min-h-[68px] bg-[#11151E] hover:bg-[#161B26] border border-white/[0.07] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors active:scale-[0.99]"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-[13px] bg-gradient-to-b from-emerald-400/25 via-emerald-500/15 to-emerald-600/5 text-emerald-300 ring-1 ring-inset ring-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] flex items-center justify-center shrink-0">
              <AppleSummaryGlyph kind="income" size={20} />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white">Einkommen</div>
              <div className="text-xs text-slate-400 truncate">
                {incomeCount} {incomeCount === 1 ? 'Eingang' : 'Eingänge'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-base font-bold text-emerald-400 tabular-nums">
              {formatEuro(income, false)}
            </span>
            <ChevronRight size={16} strokeWidth={1.75} className="text-slate-600" />
          </div>
        </button>

        {/* Ausgaben */}
        <button
          type="button"
          onClick={() => onNavigate('transactions', 'expense')}
          className="w-full min-h-[68px] bg-[#11151E] hover:bg-[#161B26] border border-white/[0.07] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors active:scale-[0.99]"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-[13px] bg-gradient-to-b from-indigo-400/25 via-indigo-500/15 to-indigo-600/5 text-indigo-300 ring-1 ring-inset ring-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] flex items-center justify-center shrink-0">
              <AppleSummaryGlyph kind="expense" size={20} />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white">Ausgaben</div>
              <div className="text-xs text-slate-400 truncate tabular-nums">
                {expenseCount} Buchungen · {formatPercent(budgetUsagePct, 0)} Budget
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-base font-bold text-white tabular-nums">
              {formatEuro(expenses, false)}
            </span>
            <ChevronRight size={16} strokeWidth={1.75} className="text-slate-600" />
          </div>
        </button>

        {/* Investiert */}
        <button
          type="button"
          onClick={() => onNavigate('transactions', 'investment')}
          className="w-full min-h-[68px] bg-[#11151E] hover:bg-[#161B26] border border-white/[0.07] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors active:scale-[0.99]"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-[13px] bg-gradient-to-b from-blue-400/25 via-blue-500/15 to-blue-600/5 text-blue-300 ring-1 ring-inset ring-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] flex items-center justify-center shrink-0">
              <AppleSummaryGlyph kind="investment" size={20} />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white">Investiert</div>
              <div className="text-xs text-slate-400 truncate">
                {investCount} {investCount === 1 ? 'Sparrate' : 'Sparraten'} · Trade Republic
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-base font-bold text-blue-400 tabular-nums">
              {formatEuro(invested, false)}
            </span>
            <ChevronRight size={16} strokeWidth={1.75} className="text-slate-600" />
          </div>
        </button>
      </section>

      {/* Clean Budget Summary below */}
      <section className="bg-[#11151E] border border-white/[0.07] rounded-3xl p-5 sm:p-6">
        <BudgetProgressSection
          budgets={budgets}
          spentByCategory={spentByCategory}
          onOpenBudgets={() => onNavigate('budgets')}
        />
      </section>
    </div>
  );
};
