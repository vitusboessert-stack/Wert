import { BudgetLimits, CategoryId, CategoryMeta, FinanceState, Transaction } from '../types/finance';

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  // Expenses
  wohnen: {
    id: 'wohnen',
    label: 'Wohnen & Nebenkosten',
    shortLabel: 'Wohnen',
    type: 'expense',
    color: '#6366F1',
    tintBg: 'bg-indigo-500/15',
    tintText: 'text-indigo-400',
  },
  lebensmittel: {
    id: 'lebensmittel',
    label: 'Lebensmittel',
    shortLabel: 'Einkauf',
    type: 'expense',
    color: '#10B981',
    tintBg: 'bg-emerald-500/15',
    tintText: 'text-emerald-400',
  },
  mobilitaet: {
    id: 'mobilitaet',
    label: 'Mobilität & Auto',
    shortLabel: 'Mobilität',
    type: 'expense',
    color: '#14B8A6',
    tintBg: 'bg-teal-500/15',
    tintText: 'text-teal-400',
  },
  abos: {
    id: 'abos',
    label: 'Abos & Verträge',
    shortLabel: 'Abos',
    type: 'expense',
    color: '#8B5CF6',
    tintBg: 'bg-violet-500/15',
    tintText: 'text-violet-400',
  },
  freizeit: {
    id: 'freizeit',
    label: 'Freizeit & Essen',
    shortLabel: 'Freizeit',
    type: 'expense',
    color: '#F59E0B',
    tintBg: 'bg-amber-500/15',
    tintText: 'text-amber-400',
  },
  gesundheit: {
    id: 'gesundheit',
    label: 'Gesundheit',
    shortLabel: 'Gesundheit',
    type: 'expense',
    color: '#F97316',
    tintBg: 'bg-orange-500/15',
    tintText: 'text-orange-400',
  },
  sonstiges: {
    id: 'sonstiges',
    label: 'Sonstiges',
    shortLabel: 'Sonstiges',
    type: 'expense',
    color: '#64748B',
    tintBg: 'bg-slate-500/20',
    tintText: 'text-slate-300',
  },

  // Income
  gehalt: {
    id: 'gehalt',
    label: 'Gehalt & Lohn',
    shortLabel: 'Gehalt',
    type: 'income',
    color: '#10B981',
    tintBg: 'bg-emerald-500/15',
    tintText: 'text-emerald-400',
  },
  freelance: {
    id: 'freelance',
    label: 'Freelance & Projekte',
    shortLabel: 'Freelance',
    type: 'income',
    color: '#3B82F6',
    tintBg: 'bg-blue-500/15',
    tintText: 'text-blue-400',
  },
  dividenden: {
    id: 'dividenden',
    label: 'Dividenden & Zinsen',
    shortLabel: 'Zinsen',
    type: 'income',
    color: '#14B8A6',
    tintBg: 'bg-teal-500/15',
    tintText: 'text-teal-400',
  },
  rueckerstattung: {
    id: 'rueckerstattung',
    label: 'Rückerstattung',
    shortLabel: 'Erstattung',
    type: 'income',
    color: '#64748B',
    tintBg: 'bg-slate-500/20',
    tintText: 'text-slate-300',
  },

  // Investments (e.g. Trade Republic transfers)
  etf: {
    id: 'etf',
    label: 'ETF-Sparplan',
    shortLabel: 'ETF',
    type: 'investment',
    color: '#3B82F6',
    tintBg: 'bg-blue-500/15',
    tintText: 'text-blue-400',
  },
  aktien: {
    id: 'aktien',
    label: 'Aktien',
    shortLabel: 'Aktien',
    type: 'investment',
    color: '#6366F1',
    tintBg: 'bg-indigo-500/15',
    tintText: 'text-indigo-400',
  },
  tagesgeld: {
    id: 'tagesgeld',
    label: 'Verrechnungskonto / Cash',
    shortLabel: 'Zinskonto',
    type: 'investment',
    color: '#14B8A6',
    tintBg: 'bg-teal-500/15',
    tintText: 'text-teal-400',
  },
  krypto: {
    id: 'krypto',
    label: 'Krypto',
    shortLabel: 'Krypto',
    type: 'investment',
    color: '#F59E0B',
    tintBg: 'bg-amber-500/15',
    tintText: 'text-amber-400',
  },
};

export const EXPENSE_CATEGORIES = Object.values(CATEGORIES).filter((c) => c.type === 'expense');
export const INCOME_CATEGORIES = Object.values(CATEGORIES).filter((c) => c.type === 'income');
export const INVESTMENT_CATEGORIES = Object.values(CATEGORIES).filter((c) => c.type === 'investment');

export const DEFAULT_BUDGETS: BudgetLimits = {
  wohnen: 1150,
  lebensmittel: 450,
  mobilitaet: 260,
  abos: 120,
  freizeit: 280,
  gesundheit: 140,
  sonstiges: 150,
};

function makeMonthlyBaseTransactions(yearMonth: string, variant: number): Transaction[] {
  const [y, m] = yearMonth.split('-');
  const groceries = [382, 415, 368, 429, 394, 342][variant % 6];
  const dining = [195, 240, 168, 212, 185, 164][variant % 6];
  const mobility = [145, 210, 132, 188, 162, 148][variant % 6];
  const freelance = [0, 620, 450, 0, 780, 540][variant % 6];
  const health = [42, 85, 35, 110, 48, 65][variant % 6];
  const misc = [68, 92, 54, 115, 76, 62][variant % 6];

  const rows: Transaction[] = [
    {
      id: `tx-${yearMonth}-salary`,
      title: 'Monatsgehalt',
      amount: 3850,
      type: 'income',
      category: 'gehalt',
      date: `${y}-${m}-01`,
      recurring: true,
      note: 'Netto-Gehaltseingang',
    },
    {
      id: `tx-${yearMonth}-rent`,
      title: 'Miete & Nebenkosten',
      amount: 1080,
      type: 'expense',
      category: 'wohnen',
      date: `${y}-${m}-02`,
      recurring: true,
      note: 'Warmmiete + Strom',
    },
    {
      id: `tx-${yearMonth}-etf-world`,
      title: 'Trade Republic ETF-Sparplan',
      amount: 700,
      type: 'investment',
      category: 'etf',
      date: `${y}-${m}-03`,
      recurring: true,
      note: 'MSCI World & EM',
    },
    {
      id: `tx-${yearMonth}-tagesgeld`,
      title: 'Trade Republic Zinskonto',
      amount: 250,
      type: 'investment',
      category: 'tagesgeld',
      date: `${y}-${m}-05`,
      recurring: true,
    },
    {
      id: `tx-${yearMonth}-aktien`,
      title: 'Trade Republic Aktien-Sparplan',
      amount: 100,
      type: 'investment',
      category: 'aktien',
      date: `${y}-${m}-07`,
      recurring: true,
    },
    {
      id: `tx-${yearMonth}-abos`,
      title: 'Internet, Mobilfunk & Cloud',
      amount: 84,
      type: 'expense',
      category: 'abos',
      date: `${y}-${m}-08`,
      recurring: true,
    },
    {
      id: `tx-${yearMonth}-groceries-1`,
      title: 'REWE & Biomarkt',
      amount: Math.round(groceries * 0.56),
      type: 'expense',
      category: 'lebensmittel',
      date: `${y}-${m}-10`,
    },
    {
      id: `tx-${yearMonth}-mobility`,
      title: 'Deutschlandticket & Tanken',
      amount: mobility,
      type: 'expense',
      category: 'mobilitaet',
      date: `${y}-${m}-12`,
    },
    {
      id: `tx-${yearMonth}-dividends`,
      title: 'Zinsen & Ausschüttung',
      amount: variant % 2 === 0 ? 64 : 38,
      type: 'income',
      category: 'dividenden',
      date: `${y}-${m}-15`,
    },
    {
      id: `tx-${yearMonth}-health`,
      title: 'Apotheke & Fitnessstudio',
      amount: health,
      type: 'expense',
      category: 'gesundheit',
      date: `${y}-${m}-16`,
      recurring: true,
    },
    {
      id: `tx-${yearMonth}-groceries-2`,
      title: 'Wocheneinkauf',
      amount: Math.round(groceries * 0.44),
      type: 'expense',
      category: 'lebensmittel',
      date: `${y}-${m}-19`,
    },
    {
      id: `tx-${yearMonth}-dining`,
      title: 'Restaurant & Café',
      amount: dining,
      type: 'expense',
      category: 'freizeit',
      date: `${y}-${m}-21`,
    },
    {
      id: `tx-${yearMonth}-misc`,
      title: 'Haushalt & Bücher',
      amount: misc,
      type: 'expense',
      category: 'sonstiges',
      date: `${y}-${m}-24`,
    },
  ];

  if (freelance > 0) {
    rows.push({
      id: `tx-${yearMonth}-freelance`,
      title: 'Designberatung Projekt',
      amount: freelance,
      type: 'income',
      category: 'freelance',
      date: `${y}-${m}-18`,
      note: 'Rechnung bezahlt',
    });
  }

  return rows;
}

export const DEFAULT_TRANSACTIONS: Transaction[] = [
  ...makeMonthlyBaseTransactions('2026-07', 0),
  ...makeMonthlyBaseTransactions('2026-08', 1),
  ...makeMonthlyBaseTransactions('2026-09', 2),
  ...makeMonthlyBaseTransactions('2026-10', 3),
  ...makeMonthlyBaseTransactions('2026-11', 4),
  ...makeMonthlyBaseTransactions('2026-12', 5),
];

export const DEFAULT_FINANCE_STATE: FinanceState = {
  transactions: DEFAULT_TRANSACTIONS,
  budgets: DEFAULT_BUDGETS,
  startingCashReserve: 7400,
};
