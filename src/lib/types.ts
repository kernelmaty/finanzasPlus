export type TransactionType = "expense" | "income";

export type PaymentMethod =
  | "cash"
  | "debit_card"
  | "credit_card"
  | "wallet";

export type AlertLevel = "high" | "medium" | "low";

export type InsightTone = "positive" | "neutral" | "warning";

export type Category = {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  isDefault?: boolean;
  userId?: string | null;
};

export type Transaction = {
  id: string;
  amount: number;
  categoryId: string;
  date: string;
  type: TransactionType;
  paymentMethod: PaymentMethod;
  notes: string;
  inflationRate?: number | null;
  adjustedAmount?: number | null;
  walletId?: string | null;
  creditCardId?: string | null;
  installmentsCount?: number | null;
  userId?: string | null;
  createdAt?: string;
};

export type Wallet = {
  id: string;
  name: string;
  provider: string;
  balance: number;
  monthlyYieldRate: number;
  color: string;
  userId?: string | null;
};

export type CreditCard = {
  id: string;
  name: string;
  brand: string;
  limitAmount: number;
  closingDay: number;
  dueDay: number;
  color: string;
  userId?: string | null;
};

export type Installment = {
  id: string;
  creditCardId: string;
  transactionId: string;
  purchaseName: string;
  purchaseDate: string;
  totalInstallments: number;
  installmentNumber: number;
  amount: number;
  dueMonth: string;
  isPaid: boolean;
  userId?: string | null;
};

export type AlertItem = {
  id: string;
  level: AlertLevel;
  title: string;
  description: string;
  context: string;
};

export type InsightItem = {
  id: string;
  title: string;
  description: string;
  tone: InsightTone;
};

export type FinanceState = {
  categories: Category[];
  transactions: Transaction[];
  wallets: Wallet[];
  creditCards: CreditCard[];
  installments: Installment[];
};

export type EnrichedTransaction = Transaction & {
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
};

export type SummaryMetrics = {
  income: number;
  expenses: number;
  balance: number;
};

export type ExpenseCategoryDatum = {
  name: string;
  value: number;
  color: string;
};

export type MonthlyTrendDatum = {
  month: string;
  income: number;
  expenses: number;
  balance: number;
};

export type WalletGrowthDatum = {
  month: string;
  total: number;
};

export type CardSummary = {
  card: CreditCard;
  currentMonthDue: number;
  pendingTotal: number;
  nextDueMonth: string | null;
};

export type ProjectionSummary = {
  projectedIncome: number;
  projectedExpenses: number;
  projectedBalance: number;
  coverageMonths: number;
};

export type TransactionInput = Omit<Transaction, "id" | "adjustedAmount">;

export type CategoryInput = Omit<Category, "id">;

export type WalletInput = Omit<Wallet, "id">;

export type CreditCardInput = Omit<CreditCard, "id">;

export type CardExpenseInput = {
  creditCardId: string;
  categoryId: string;
  purchaseName: string;
  amount: number;
  purchaseDate: string;
  installmentsCount: number;
};
