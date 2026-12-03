import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { BudgetsView } from './components/BudgetsView';
import { AppleNavGlyph } from './components/CategoryIcon';
import { DashboardView } from './components/DashboardView';
import { MonthlySavingsPoint } from './components/SavingsTrendChart';
import { TransactionModal } from './components/TransactionModal';
import { TransactionsView } from './components/TransactionsView';
import { DEFAULT_FINANCE_STATE } from './data/defaultData';
import {
  ActiveView,
  ExpenseCategoryId,
  FinanceState,
  Transaction,
  TransactionType,
} from './types/finance';
import { formatCompactMonthLabel, generateId, shiftMonth } from './utils/formatters';

const STORAGE_KEY = 'wert_finance_state_v2';

const NAV_ITEMS: Array<{
  id: ActiveView;
  label: string;
}> = [
  { id: 'dashboard', label: 'Übersicht' },
  { id: 'transactions', label: 'Buchungen' },
  { id: 'budgets', label: 'Budgets' },
];

export default function App() {
  const [state, setState] = useState<FinanceState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as FinanceState;
        if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) {
          return parsed;
        }
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_FINANCE_STATE;
  });

  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [ledgerFilter, setLedgerFilter] = useState<'all' | TransactionType>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txDefaultType, setTxDefaultType] = useState<TransactionType>('expense');

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const monthlySeries: MonthlySavingsPoint[] = useMemo(() => {
    const monthKeys = new Set<string>();
    for (let i = -5; i <= 0; i++) {
      monthKeys.add(shiftMonth(selectedMonth, i));
    }
    for (const tx of state.transactions) {
      if (tx.date.length >= 7) {
        monthKeys.add(tx.date.slice(0, 7));
      }
    }

    const sortedAllMonths = Array.from(monthKeys).sort();
    let runningSavings = state.startingCashReserve;

    const allPoints = sortedAllMonths.map((ym) => {
      let income = 0;
      let expenses = 0;
      let invested = 0;
      for (const tx of state.transactions) {
        if (tx.date.startsWith(ym)) {
          if (tx.type === 'income') income += tx.amount;
          else if (tx.type === 'expense') expenses += tx.amount;
          else if (tx.type === 'investment') invested += tx.amount;
        }
      }
      const totalMonthlySaved = income - expenses;
      const cashSaved = totalMonthlySaved - invested;
      runningSavings += totalMonthlySaved;
      return {
        yearMonth: ym,
        income,
        expenses,
        invested,
        cashSaved,
        totalMonthlySaved,
        cumulativeSavings: runningSavings,
      };
    });

    const selIdx = allPoints.findIndex((p) => p.yearMonth === selectedMonth);
    if (selIdx === -1) return allPoints.slice(-6);
    const start = Math.max(0, selIdx - 5);
    return allPoints.slice(start, selIdx + 1);
  }, [state.transactions, state.startingCashReserve, selectedMonth]);

  const handleNavigate = (view: ActiveView, typeFilter?: 'all' | TransactionType) => {
    if (view === 'transactions') {
      setLedgerFilter(typeFilter ?? 'all');
    }
    setActiveView(view);
  };

  const openAddTransaction = (type: TransactionType = 'expense') => {
    setEditingTx(null);
    setTxDefaultType(type);
    setTxModalOpen(true);
  };

  const openEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setTxDefaultType(tx.type);
    setTxModalOpen(true);
  };

  const handleSaveTransaction = (txData: Omit<Transaction, 'id'>, existingId?: string) => {
    setState((prev) => {
      if (existingId) {
        return {
          ...prev,
          transactions: prev.transactions.map((t) =>
            t.id === existingId ? { ...txData, id: existingId } : t
          ),
        };
      }
      return {
        ...prev,
        transactions: [{ ...txData, id: generateId('tx') }, ...prev.transactions],
      };
    });
    if (txData.date.length >= 7) {
      setSelectedMonth(txData.date.slice(0, 7));
    }
  };

  const handleDeleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  };

  const handleUpdateBudget = (category: ExpenseCategoryId, limit: number) => {
    setState((prev) => ({
      ...prev,
      budgets: {
        ...prev.budgets,
        [category]: limit,
      },
    }));
  };

  const handleResetDemo = () => {
    setState(DEFAULT_FINANCE_STATE);
    setSelectedMonth('2026-12');
  };

  return (
    <div className="min-h-screen bg-[#090B10] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-56 lg:shrink-0 border-r border-white/[0.06] bg-[#0B0E14] sticky top-0 h-screen">
        <div className="h-14 px-5 flex items-center gap-2.5 border-b border-white/[0.06]">
          <img
            src="/assets/aistudio/image_62e62c6c.png"
            alt="Wert Logo"
            className="w-6 h-6 object-contain invert mix-blend-screen select-none shrink-0"
          />
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap">
            Wert
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Hauptnavigation">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#161B26] text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                }`}
              >
                <AppleNavGlyph tab={item.id} active={active} size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={handleResetDemo}
            className="w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.04] transition-colors whitespace-nowrap"
          >
            <RotateCcw size={14} strokeWidth={1.75} />
            <span>Beispieldaten laden</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-8">
        {/* Compact Mobile-First Header: Logo + Name | Compact Month Switcher | + Button */}
        <header className="h-14 px-3.5 sm:px-6 border-b border-white/[0.06] bg-[#090B10]/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-2">
          {/* Left: Only Logo + New Short Name */}
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-2 min-h-[40px] shrink-0 text-left"
          >
            <img
              src="/assets/aistudio/image_62e62c6c.png"
              alt="Wert Logo"
              className="w-6 h-6 object-contain invert mix-blend-screen select-none shrink-0 lg:hidden"
            />
            <span className="text-base font-bold tracking-tight text-white whitespace-nowrap lg:hidden">
              Wert
            </span>
            <span className="hidden lg:inline text-sm font-semibold text-slate-200 whitespace-nowrap">
              {activeView === 'dashboard'
                ? 'Übersicht'
                : activeView === 'transactions'
                  ? 'Buchungen'
                  : 'Budgets'}
            </span>
          </button>

          {/* Center: Compact Month Bar ("Dezember 26") */}
          <div className="flex items-center bg-[#11151E] border border-white/[0.07] rounded-xl p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonth(m, -1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              aria-label="Vorheriger Monat"
            >
              <ChevronLeft size={15} strokeWidth={2} />
            </button>
            <span className="px-1.5 text-xs font-semibold text-slate-100 min-w-[82px] text-center whitespace-nowrap">
              {formatCompactMonthLabel(selectedMonth)}
            </span>
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonth(m, 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              aria-label="Nächster Monat"
            >
              <ChevronRight size={15} strokeWidth={2} />
            </button>
          </div>

          {/* Right: Compact + Action */}
          <button
            type="button"
            onClick={() => openAddTransaction('expense')}
            className="h-9 px-3 sm:px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0"
            aria-label="Neue Buchung"
          >
            <Plus size={16} strokeWidth={2.25} />
            <span className="hidden sm:inline">Neu</span>
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-4xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-6">
          {activeView === 'dashboard' && (
            <DashboardView
              selectedMonth={selectedMonth}
              onSelectMonth={setSelectedMonth}
              transactions={state.transactions}
              budgets={state.budgets}
              monthlySeries={monthlySeries}
              onNavigate={handleNavigate}
            />
          )}

          {activeView === 'transactions' && (
            <TransactionsView
              selectedMonth={selectedMonth}
              initialFilter={ledgerFilter}
              transactions={state.transactions}
              onAddTransaction={openAddTransaction}
              onEditTransaction={openEditTransaction}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeView === 'budgets' && (
            <BudgetsView
              selectedMonth={selectedMonth}
              budgets={state.budgets}
              transactions={state.transactions}
              onUpdateBudget={handleUpdateBudget}
            />
          )}
        </main>
      </div>

      {/* Compact Mobile Bottom Tab Bar (56px, well under 15% cap) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#0B0E14]/95 backdrop-blur-md border-t border-white/[0.07] grid grid-cols-3"
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-blue-400 font-semibold' : 'text-slate-500'
              }`}
            >
              <AppleNavGlyph tab={item.id} active={active} size={21} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Add/Edit Modal */}
      <TransactionModal
        isOpen={txModalOpen}
        initialTransaction={editingTx}
        defaultMonth={selectedMonth}
        defaultType={txDefaultType}
        onClose={() => setTxModalOpen(false)}
        onSave={handleSaveTransaction}
        onDelete={handleDeleteTransaction}
      />
    </div>
  );
}
