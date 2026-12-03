import React, { useEffect, useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../data/defaultData';
import { Transaction, TransactionType } from '../types/finance';
import {
  exportTransactionsCsv,
  formatDateShort,
  formatEuro,
  formatSignedEuro,
} from '../utils/formatters';
import { CategoryIconBadge } from './CategoryIcon';

interface TransactionsViewProps {
  selectedMonth: string;
  initialFilter?: 'all' | TransactionType;
  transactions: Transaction[];
  onAddTransaction: (type?: TransactionType) => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  selectedMonth,
  initialFilter = 'all',
  transactions,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>(initialFilter);

  useEffect(() => {
    setTypeFilter(initialFilter);
  }, [initialFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        if (!tx.date.startsWith(selectedMonth)) return false;
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (q) {
          const catLabel = CATEGORIES[tx.category]?.label.toLowerCase() ?? '';
          const match =
            tx.title.toLowerCase().includes(q) ||
            catLabel.includes(q) ||
            (tx.note && tx.note.toLowerCase().includes(q));
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, selectedMonth, typeFilter, search]);

  const handleExport = () => {
    exportTransactionsCsv(
      filtered.map((tx) => ({
        date: tx.date,
        title: tx.title,
        type:
          tx.type === 'income'
            ? 'Einnahme'
            : tx.type === 'expense'
              ? 'Ausgabe'
              : 'Investiert',
        category: CATEGORIES[tx.category].label,
        amount: tx.type === 'expense' ? -tx.amount : tx.amount,
        note: tx.note,
      })),
      `wert-buchungen-${selectedMonth}.csv`
    );
  };

  return (
    <div className="space-y-4">
      {/* Compact Mobile-First Filter Card */}
      <div className="bg-[#11151E] border border-white/[0.07] rounded-3xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={16}
              strokeWidth={1.75}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Suchen..."
              className="w-full min-h-[44px] pl-9 pr-4 py-2 text-sm bg-[#090B10] border border-white/[0.08] rounded-xl text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-500"
            />
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={filtered.length === 0}
            className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-300 bg-[#090B10] border border-white/[0.08] hover:bg-white/[0.05] disabled:opacity-40 rounded-xl transition-colors whitespace-nowrap shrink-0"
            aria-label="CSV Export"
          >
            <Download size={16} strokeWidth={1.75} />
            <span className="hidden sm:inline">CSV</span>
          </button>
        </div>

        {/* Type Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#090B10] border border-white/[0.06] rounded-xl overflow-x-auto">
          {(
            [
              { id: 'all', label: 'Alle' },
              { id: 'income', label: 'Einkommen' },
              { id: 'expense', label: 'Ausgaben' },
              { id: 'investment', label: 'Investiert' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`flex-1 min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === tab.id
                  ? 'bg-[#1B2230] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ledger List */}
      <section className="bg-[#11151E] border border-white/[0.07] rounded-3xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm font-medium text-slate-200">
              Keine Buchungen gefunden
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Erfasse eine neue Buchung oder ändere die Filterauswahl.
            </p>
            <button
              type="button"
              onClick={() => onAddTransaction(typeFilter === 'all' ? 'expense' : typeFilter)}
              className="mt-4 min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors"
            >
              <Plus size={15} strokeWidth={2} />
              Buchung hinzufügen
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filtered.map((tx) => {
              const cat = CATEGORIES[tx.category];
              const signedAmt = tx.type === 'income' ? tx.amount : -tx.amount;

              return (
                <div
                  key={tx.id}
                  onClick={() => onEditTransaction(tx)}
                  className="px-4 py-3.5 min-h-[64px] flex items-center justify-between gap-3 hover:bg-white/[0.03] active:bg-white/[0.05] cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIconBadge category={tx.category} size="md" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-100 truncate">
                        {tx.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span>{cat.shortLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatDateShort(tx.date)}</span>
                        {tx.type === 'investment' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-blue-400">Investiert</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        tx.type === 'income'
                          ? 'text-emerald-400'
                          : tx.type === 'investment'
                            ? 'text-blue-400'
                            : 'text-white'
                      }`}
                    >
                      {tx.type === 'investment'
                        ? formatEuro(tx.amount)
                        : formatSignedEuro(signedAmt)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditTransaction(tx);
                      }}
                      className="hidden sm:flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.06] transition-colors"
                      aria-label={`${tx.title} bearbeiten`}
                    >
                      <Pencil size={15} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTransaction(tx.id);
                      }}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      aria-label={`${tx.title} löschen`}
                    >
                      <Trash2 size={15} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
