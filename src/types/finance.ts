export type TransactionType = 'income' | 'expense' | 'investment';

export type ExpenseCategoryId =
  | 'wohnen'
  | 'lebensmittel'
  | 'mobilitaet'
  | 'abos'
  | 'freizeit'
  | 'gesundheit'
  | 'sonstiges';

export type IncomeCategoryId =
  | 'gehalt'
  | 'freelance'
  | 'dividenden'
  | 'rueckerstattung';

export type InvestmentCategoryId =
  | 'etf'
  | 'aktien'
  | 'tagesgeld'
  | 'krypto';

export type CategoryId = ExpenseCategoryId | IncomeCategoryId | InvestmentCategoryId;

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  type: TransactionType;
  color: string;
  tintBg: string;
  tintText: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: CategoryId;
  date: string; // YYYY-MM-DD
  recurring?: boolean;
  note?: string;
}

export type BudgetLimits = Record<ExpenseCategoryId, number>;

export type ActiveView = 'dashboard' | 'transactions' | 'budgets';

export interface FinanceState {
  transactions: Transaction[];
  budgets: BudgetLimits;
  startingCashReserve: number;
}
