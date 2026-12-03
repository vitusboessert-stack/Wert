import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  INVESTMENT_CATEGORIES,
} from '../data/defaultData';
import { CategoryId, Transaction, TransactionType } from '../types/finance';
import { CategoryIcon } from './CategoryIcon';

interface TransactionModalProps {
  isOpen: boolean;
  initialTransaction?: Transaction | null;
  defaultMonth: string;
  defaultType?: TransactionType;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  initialTransaction,
  defaultMonth,
  defaultType = 'expense',
  onClose,
  onSave,
  onDelete,
}) => {
  const [type, setType] = useState<TransactionType>(defaultType);
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<CategoryId>('lebensmittel');
  const [date, setDate] = useState(`${defaultMonth}-15`);
  const [recurring, setRecurring] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialTransaction) {
      setType(initialTransaction.type);
      setTitle(initialTransaction.title);
      setAmountStr(String(initialTransaction.amount).replace('.', ','));
      setCategory(initialTransaction.category);
      setDate(initialTransaction.date);
      setRecurring(Boolean(initialTransaction.recurring));
      setNote(initialTransaction.note ?? '');
    } else {
      setType(defaultType);
      setTitle('');
      setAmountStr('');
      setCategory(
        defaultType === 'income'
          ? 'gehalt'
          : defaultType === 'investment'
            ? 'etf'
            : 'lebensmittel'
      );
      const today = new Date();
      const ym = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      setDate(
        ym === defaultMonth
          ? `${ym}-${String(today.getDate()).padStart(2, '0')}`
          : `${defaultMonth}-15`
      );
      setRecurring(false);
      setNote('');
    }
  }, [isOpen, initialTransaction, defaultMonth, defaultType]);

  if (!isOpen) return null;

  const categoriesForType =
    type === 'expense'
      ? EXPENSE_CATEGORIES
      : type === 'income'
        ? INCOME_CATEGORIES
        : INVESTMENT_CATEGORIES;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const list =
      nextType === 'expense'
        ? EXPENSE_CATEGORIES
        : nextType === 'income'
          ? INCOME_CATEGORIES
          : INVESTMENT_CATEGORIES;
    if (!list.some((c) => c.id === category)) {
      setCategory(list[0].id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amountStr.replace(',', '.'));
    if (!title.trim()) {
      setError('Bitte gib eine Beschreibung ein.');
      return;
    }
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Bitte gib einen gültigen Betrag größer als 0 € ein.');
      return;
    }

    onSave(
      {
        title: title.trim(),
        amount: Math.round(parsedAmount * 100) / 100,
        type,
        category,
        date,
        recurring,
        note: note.trim() || undefined,
      },
      initialTransaction?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full sm:max-w-md bg-[#11151E] border-t sm:border border-white/[0.08] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1 bg-slate-700 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06]">
          <h2 id="tx-modal-title" className="text-base font-semibold text-white">
            {initialTransaction ? 'Buchung bearbeiten' : 'Neue Buchung'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
            aria-label="Schließen"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {/* Segmented Type Control */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#090B10] border border-white/[0.06] rounded-xl">
            {(
              [
                { id: 'expense', label: 'Ausgabe' },
                { id: 'income', label: 'Einkommen' },
                { id: 'investment', label: 'Investiert' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleTypeChange(opt.id)}
                className={`min-h-[38px] py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  type === opt.id
                    ? 'bg-[#1B2230] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-5 gap-3">
            <div className="col-span-3">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Betrag (€)
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                autoFocus
                className="w-full min-h-[44px] px-3.5 py-2.5 text-lg font-semibold tabular-nums bg-[#090B10] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-500"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Datum
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 text-xs sm:text-sm tabular-nums bg-[#090B10] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Bezeichnung
            </label>
            <input
              type="text"
              placeholder={
                type === 'income'
                  ? 'z. B. Monatsgehalt, Freelance'
                  : type === 'investment'
                    ? 'z. B. Trade Republic Sparplan'
                    : 'z. B. Wocheneinkauf, Miete'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#090B10] border border-white/[0.08] rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              Kategorie
            </label>
            <div className="grid grid-cols-2 gap-2">
              {categoriesForType.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-colors ${
                      selected
                        ? 'border-blue-500 bg-blue-500/15 text-white'
                        : 'border-white/[0.08] bg-[#090B10] hover:bg-white/[0.04] text-slate-300'
                    }`}
                  >
                    <span className={`${cat.tintText} shrink-0`}>
                      <CategoryIcon category={cat.id} size={16} strokeWidth={1.75} />
                    </span>
                    <span className="text-xs font-medium truncate">{cat.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <label className="inline-flex items-center gap-2.5 min-h-[40px] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={recurring}
                onChange={(e) => setRecurring(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-[#090B10] text-blue-600 focus:ring-blue-600"
              />
              <span className="text-xs font-medium text-slate-300">
                Monatlich wiederkehrend
              </span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Notiz (optional)
            </label>
            <input
              type="text"
              placeholder="Kurzer Hinweis..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#090B10] border border-white/[0.08] rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-500"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
            {initialTransaction && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(initialTransaction.id);
                  onClose();
                }}
                className="min-h-[44px] px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
              >
                Löschen
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors"
              >
                Speichern
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
