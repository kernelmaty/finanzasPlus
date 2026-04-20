"use client";

import {
  useCallback,
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState,
} from "react";
import { addMonths, format, parseISO, startOfMonth } from "date-fns";

import { useAuth } from "@/components/providers/auth-provider";
import { getAlerts, getCardSummaries, getCurrentMonthMetrics, getExpenseByCategory, getInsights, getMonthlyTrend, getNextMonthProjection, getRecentTransactions, getUpcomingInstallments, getWalletGrowthSeries } from "@/lib/finance";
import { getDemoFinanceState } from "@/lib/demo-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type {
  CardExpenseInput,
  Category,
  CategoryInput,
  CreditCard,
  CreditCardInput,
  FinanceState,
  Installment,
  Transaction,
  TransactionInput,
  Wallet,
  WalletInput,
} from "@/lib/types";
import { generateId, toNumber } from "@/lib/utils";

const LOCAL_STORAGE_KEY = "finanzas-ar-demo-state-v1";

type FinanceContextValue = {
  source: "demo" | "supabase";
  loading: boolean;
  error: string | null;
  data: FinanceState;
  categories: Category[];
  transactions: Transaction[];
  wallets: Wallet[];
  creditCards: CreditCard[];
  installments: Installment[];
  metrics: ReturnType<typeof getCurrentMonthMetrics>;
  expenseByCategory: ReturnType<typeof getExpenseByCategory>;
  monthlyTrend: ReturnType<typeof getMonthlyTrend>;
  recentTransactions: ReturnType<typeof getRecentTransactions>;
  cardSummaries: ReturnType<typeof getCardSummaries>;
  walletGrowth: ReturnType<typeof getWalletGrowthSeries>;
  alerts: ReturnType<typeof getAlerts>;
  insights: ReturnType<typeof getInsights>;
  projection: ReturnType<typeof getNextMonthProjection>;
  upcomingInstallments: ReturnType<typeof getUpcomingInstallments>;
  refresh: () => Promise<void>;
  addTransaction: (input: TransactionInput) => Promise<void>;
  updateTransaction: (id: string, input: TransactionInput) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  upsertCategory: (input: CategoryInput, id?: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addCreditCard: (input: CreditCardInput) => Promise<void>;
  addCardExpense: (input: CardExpenseInput) => Promise<void>;
  toggleInstallmentPaid: (id: string) => Promise<void>;
  upsertWallet: (input: WalletInput, id?: string) => Promise<void>;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

function readLocalFinanceState() {
  if (typeof window === "undefined") {
    return getDemoFinanceState();
  }

  const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);

  if (!raw) {
    return getDemoFinanceState();
  }

  try {
    return JSON.parse(raw) as FinanceState;
  } catch {
    return getDemoFinanceState();
  }
}

function persistLocalFinanceState(data: FinanceState) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
}

function applyInflationAdjustment(
  amount: number,
  inflationRate?: number | null,
) {
  if (!inflationRate) {
    return null;
  }

  return amount * (1 + inflationRate / 100);
}

function mapCategoryRow(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    type: row.type === "income" ? "income" : "expense",
    color: String(row.color ?? "#94a3b8"),
    icon: String(row.icon ?? "default"),
    isDefault: Boolean(row.is_default),
    userId: row.user_id ? String(row.user_id) : null,
  };
}

function mapTransactionRow(row: Record<string, unknown>): Transaction {
  return {
    id: String(row.id),
    amount: Number(row.amount ?? 0),
    categoryId: String(row.category_id),
    date: String(row.date),
    type: row.type === "income" ? "income" : "expense",
    paymentMethod:
      row.payment_method === "cash" ||
      row.payment_method === "debit_card" ||
      row.payment_method === "credit_card" ||
      row.payment_method === "wallet"
        ? row.payment_method
        : "cash",
    notes: String(row.notes ?? ""),
    inflationRate:
      row.inflation_rate === null || row.inflation_rate === undefined
        ? null
        : Number(row.inflation_rate),
    adjustedAmount:
      row.adjusted_amount === null || row.adjusted_amount === undefined
        ? null
        : Number(row.adjusted_amount),
    walletId: row.wallet_id ? String(row.wallet_id) : null,
    creditCardId: row.credit_card_id ? String(row.credit_card_id) : null,
    installmentsCount:
      row.installments_count === null || row.installments_count === undefined
        ? null
        : Number(row.installments_count),
    userId: row.user_id ? String(row.user_id) : null,
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

function mapWalletRow(row: Record<string, unknown>): Wallet {
  return {
    id: String(row.id),
    name: String(row.name),
    provider: String(row.provider),
    balance: Number(row.balance ?? 0),
    monthlyYieldRate: Number(row.monthly_yield_rate ?? 0),
    color: String(row.color ?? "#0f766e"),
    userId: row.user_id ? String(row.user_id) : null,
  };
}

function mapCardRow(row: Record<string, unknown>): CreditCard {
  return {
    id: String(row.id),
    name: String(row.name),
    brand: String(row.brand),
    limitAmount: Number(row.limit_amount ?? 0),
    closingDay: Number(row.closing_day ?? 1),
    dueDay: Number(row.due_day ?? 1),
    color: String(row.color ?? "#2563eb"),
    userId: row.user_id ? String(row.user_id) : null,
  };
}

function mapInstallmentRow(row: Record<string, unknown>): Installment {
  return {
    id: String(row.id),
    creditCardId: String(row.credit_card_id),
    transactionId: String(row.transaction_id),
    purchaseName: String(row.purchase_name),
    purchaseDate: String(row.purchase_date),
    totalInstallments: Number(row.total_installments ?? 1),
    installmentNumber: Number(row.installment_number ?? 1),
    amount: Number(row.amount ?? 0),
    dueMonth: String(row.due_month),
    isPaid: Boolean(row.is_paid),
    userId: row.user_id ? String(row.user_id) : null,
  };
}

async function fetchSupabaseFinanceState(userId: string): Promise<FinanceState> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return getDemoFinanceState();
  }

  const [{ data: categories }, { data: transactions }, { data: wallets }, { data: cards }, { data: installments }] =
    await Promise.all([
      supabase.from("categories").select("*").eq("user_id", userId).order("name"),
      supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .order("date", { ascending: false }),
      supabase.from("wallets").select("*").eq("user_id", userId).order("name"),
      supabase.from("credit_cards").select("*").eq("user_id", userId).order("name"),
      supabase
        .from("installments")
        .select("*")
        .eq("user_id", userId)
        .order("due_month", { ascending: true }),
    ]);

  return {
    categories: (categories ?? []).map((row) => mapCategoryRow(row)),
    transactions: (transactions ?? []).map((row) => mapTransactionRow(row)),
    wallets: (wallets ?? []).map((row) => mapWalletRow(row)),
    creditCards: (cards ?? []).map((row) => mapCardRow(row)),
    installments: (installments ?? []).map((row) => mapInstallmentRow(row)),
  };
}

function buildInstallmentSchedule(
  card: CreditCard,
  transactionId: string,
  userId: string | undefined | null,
  input: CardExpenseInput,
) {
  const purchaseDate = parseISO(input.purchaseDate);
  const firstDueOffset = purchaseDate.getDate() > card.closingDay ? 1 : 0;

  return Array.from({ length: input.installmentsCount }, (_, index) => {
    const dueMonth = format(
      addMonths(startOfMonth(purchaseDate), firstDueOffset + index),
      "yyyy-MM",
    );

    return {
      id: generateId("installment"),
      creditCardId: card.id,
      transactionId,
      purchaseName: input.purchaseName,
      purchaseDate: input.purchaseDate,
      totalInstallments: input.installmentsCount,
      installmentNumber: index + 1,
      amount: input.amount / input.installmentsCount,
      dueMonth,
      isPaid: false,
      userId: userId ?? null,
    } satisfies Installment;
  });
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { configured, user } = useAuth();
  const [data, setData] = useState<FinanceState>(getDemoFinanceState());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<"demo" | "supabase">("demo");

  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      if (configured && user) {
        const next = await fetchSupabaseFinanceState(user.id);

        startTransition(() => {
          setData(next);
          setSource("supabase");
          setError(null);
        });
      } else {
        const next = readLocalFinanceState();

        startTransition(() => {
          setData(next);
          setSource("demo");
          setError(null);
        });
      }
    } catch (refreshError) {
      setSource("demo");
      setData(readLocalFinanceState());
      setError(
        refreshError instanceof Error
          ? `${refreshError.message}. Se cargó el modo demo.`
          : "No se pudo leer la base. Se cargó el modo demo.",
      );
    } finally {
      setLoading(false);
    }
  }, [configured, user]);

  useEffect(() => {
    queueMicrotask(() => {
      void refresh();
    });
  }, [refresh]);

  useEffect(() => {
    if (source === "demo") {
      persistLocalFinanceState(data);
    }
  }, [data, source]);

  const addTransaction = useCallback(async (input: TransactionInput) => {
    const normalized: Transaction = {
      ...input,
      id: generateId("transaction"),
      amount: toNumber(input.amount),
      inflationRate: input.inflationRate ?? null,
      adjustedAmount: applyInflationAdjustment(
        toNumber(input.amount),
        input.inflationRate,
      ),
      userId: user?.id ?? null,
    };

    if (source === "supabase" && user) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return;
      }

      const { error: insertError } = await supabase.from("transactions").insert({
        id: normalized.id,
        user_id: user.id,
        category_id: normalized.categoryId,
        amount: normalized.amount,
        date: normalized.date,
        type: normalized.type,
        payment_method: normalized.paymentMethod,
        notes: normalized.notes,
        inflation_rate: normalized.inflationRate,
        adjusted_amount: normalized.adjustedAmount,
        wallet_id: normalized.walletId,
        credit_card_id: normalized.creditCardId,
        installments_count: normalized.installmentsCount,
      });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      await refresh();
      return;
    }

    setData((current) => ({
      ...current,
      transactions: [normalized, ...current.transactions],
    }));
  }, [refresh, source, user]);

  const updateTransaction = useCallback(async (id: string, input: TransactionInput) => {
    const normalized = {
      ...input,
      amount: toNumber(input.amount),
      inflationRate: input.inflationRate ?? null,
      adjustedAmount: applyInflationAdjustment(
        toNumber(input.amount),
        input.inflationRate,
      ),
    };

    if (source === "supabase" && user) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return;
      }

      const { error: updateError } = await supabase
        .from("transactions")
        .update({
          category_id: normalized.categoryId,
          amount: normalized.amount,
          date: normalized.date,
          type: normalized.type,
          payment_method: normalized.paymentMethod,
          notes: normalized.notes,
          inflation_rate: normalized.inflationRate,
          adjusted_amount: normalized.adjustedAmount,
          wallet_id: normalized.walletId,
          credit_card_id: normalized.creditCardId,
          installments_count: normalized.installmentsCount,
        })
        .eq("id", id)
        .eq("user_id", user.id);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      await refresh();
      return;
    }

    setData((current) => ({
      ...current,
      transactions: current.transactions.map((transaction) =>
        transaction.id === id
          ? {
              ...transaction,
              ...normalized,
            }
          : transaction,
        ),
    }));
  }, [refresh, source, user]);

  const deleteTransaction = useCallback(async (id: string) => {
    if (source === "supabase" && user) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return;
      }

      await supabase.from("installments").delete().eq("transaction_id", id);
      const { error: deleteError } = await supabase
        .from("transactions")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (deleteError) {
        setError(deleteError.message);
        return;
      }

      await refresh();
      return;
    }

    setData((current) => ({
      ...current,
      transactions: current.transactions.filter((transaction) => transaction.id !== id),
      installments: current.installments.filter(
        (installment) => installment.transactionId !== id,
      ),
    }));
  }, [refresh, source, user]);

  const upsertCategory = useCallback(async (input: CategoryInput, id?: string) => {
    if (source === "supabase" && user) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return;
      }

      const payload = {
        name: input.name,
        type: input.type,
        color: input.color,
        icon: input.icon,
        is_default: input.isDefault ?? false,
        user_id: user.id,
      };

      const query = id
        ? supabase.from("categories").update(payload).eq("id", id).eq("user_id", user.id)
        : supabase.from("categories").insert({ id: generateId("category"), ...payload });

      const { error: categoryError } = await query;

      if (categoryError) {
        setError(categoryError.message);
        return;
      }

      await refresh();
      return;
    }

    setData((current) => ({
      ...current,
      categories: id
        ? current.categories.map((category) =>
            category.id === id ? { ...category, ...input } : category,
          )
        : [...current.categories, { id: generateId("category"), ...input }],
    }));
  }, [refresh, source, user]);

  const deleteCategory = useCallback(async (id: string) => {
    if (source === "supabase" && user) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return;
      }

      const { error: deleteError } = await supabase
        .from("categories")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (deleteError) {
        setError(deleteError.message);
        return;
      }

      await refresh();
      return;
    }

    setData((current) => ({
      ...current,
      categories: current.categories.filter((category) => category.id !== id),
    }));
  }, [refresh, source, user]);

  const addCreditCard = useCallback(async (input: CreditCardInput) => {
    const normalized: CreditCard = {
      id: generateId("card"),
      ...input,
      limitAmount: toNumber(input.limitAmount),
      closingDay: toNumber(input.closingDay),
      dueDay: toNumber(input.dueDay),
      userId: user?.id ?? null,
    };

    if (source === "supabase" && user) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return;
      }

      const { error: cardError } = await supabase.from("credit_cards").insert({
        id: normalized.id,
        user_id: user.id,
        name: normalized.name,
        brand: normalized.brand,
        limit_amount: normalized.limitAmount,
        closing_day: normalized.closingDay,
        due_day: normalized.dueDay,
        color: normalized.color,
      });

      if (cardError) {
        setError(cardError.message);
        return;
      }

      await refresh();
      return;
    }

    setData((current) => ({
      ...current,
      creditCards: [...current.creditCards, normalized],
    }));
  }, [refresh, source, user]);

  const addCardExpense = useCallback(async (input: CardExpenseInput) => {
    const card = data.creditCards.find((candidate) => candidate.id === input.creditCardId);

    if (!card) {
      setError("Seleccioná una tarjeta válida.");
      return;
    }

    const transactionId = generateId("transaction");
    const normalizedTransaction: Transaction = {
      id: transactionId,
      amount: toNumber(input.amount),
      categoryId: input.categoryId,
      date: input.purchaseDate,
      type: "expense",
      paymentMethod: "credit_card",
      notes: input.purchaseName,
      creditCardId: input.creditCardId,
      installmentsCount: input.installmentsCount,
      userId: user?.id ?? null,
    };

    const schedule = buildInstallmentSchedule(card, transactionId, user?.id, input);

    if (source === "supabase" && user) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return;
      }

      const { error: transactionError } = await supabase.from("transactions").insert({
        id: normalizedTransaction.id,
        user_id: user.id,
        category_id: normalizedTransaction.categoryId,
        amount: normalizedTransaction.amount,
        date: normalizedTransaction.date,
        type: normalizedTransaction.type,
        payment_method: normalizedTransaction.paymentMethod,
        notes: normalizedTransaction.notes,
        credit_card_id: normalizedTransaction.creditCardId,
        installments_count: normalizedTransaction.installmentsCount,
      });

      if (transactionError) {
        setError(transactionError.message);
        return;
      }

      const { error: installmentError } = await supabase.from("installments").insert(
        schedule.map((installment) => ({
          id: installment.id,
          user_id: user.id,
          credit_card_id: installment.creditCardId,
          transaction_id: installment.transactionId,
          purchase_name: installment.purchaseName,
          purchase_date: installment.purchaseDate,
          total_installments: installment.totalInstallments,
          installment_number: installment.installmentNumber,
          amount: installment.amount,
          due_month: installment.dueMonth,
          is_paid: installment.isPaid,
        })),
      );

      if (installmentError) {
        setError(installmentError.message);
        return;
      }

      await refresh();
      return;
    }

    setData((current) => ({
      ...current,
      transactions: [normalizedTransaction, ...current.transactions],
      installments: [...current.installments, ...schedule],
    }));
  }, [data.creditCards, refresh, source, user]);

  const toggleInstallmentPaid = useCallback(async (id: string) => {
    const target = data.installments.find((installment) => installment.id === id);

    if (!target) {
      return;
    }

    if (source === "supabase" && user) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return;
      }

      const { error: toggleError } = await supabase
        .from("installments")
        .update({ is_paid: !target.isPaid })
        .eq("id", id)
        .eq("user_id", user.id);

      if (toggleError) {
        setError(toggleError.message);
        return;
      }

      await refresh();
      return;
    }

    setData((current) => ({
      ...current,
      installments: current.installments.map((installment) =>
        installment.id === id
          ? { ...installment, isPaid: !installment.isPaid }
          : installment,
      ),
    }));
  }, [data.installments, refresh, source, user]);

  const upsertWallet = useCallback(async (input: WalletInput, id?: string) => {
    const normalized = {
      ...input,
      balance: toNumber(input.balance),
      monthlyYieldRate: toNumber(input.monthlyYieldRate),
    };

    if (source === "supabase" && user) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return;
      }

      const payload = {
        name: normalized.name,
        provider: normalized.provider,
        balance: normalized.balance,
        monthly_yield_rate: normalized.monthlyYieldRate,
        color: normalized.color,
        user_id: user.id,
      };

      const query = id
        ? supabase.from("wallets").update(payload).eq("id", id).eq("user_id", user.id)
        : supabase.from("wallets").insert({ id: generateId("wallet"), ...payload });

      const { error: walletError } = await query;

      if (walletError) {
        setError(walletError.message);
        return;
      }

      await refresh();
      return;
    }

    setData((current) => ({
      ...current,
      wallets: id
        ? current.wallets.map((wallet) =>
            wallet.id === id ? { ...wallet, ...normalized } : wallet,
          )
        : [...current.wallets, { id: generateId("wallet"), ...normalized }],
    }));
  }, [refresh, source, user]);

  const value: FinanceContextValue = {
    source,
    loading,
    error,
    data,
    categories: data.categories,
    transactions: data.transactions,
    wallets: data.wallets,
    creditCards: data.creditCards,
    installments: data.installments,
    metrics: getCurrentMonthMetrics(data),
    expenseByCategory: getExpenseByCategory(data),
    monthlyTrend: getMonthlyTrend(data),
    recentTransactions: getRecentTransactions(data),
    cardSummaries: getCardSummaries(data),
    walletGrowth: getWalletGrowthSeries(data),
    alerts: getAlerts(data),
    insights: getInsights(data),
    projection: getNextMonthProjection(data),
    upcomingInstallments: getUpcomingInstallments(data),
    refresh,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    upsertCategory,
    deleteCategory,
    addCreditCard,
    addCardExpense,
    toggleInstallmentPaid,
    upsertWallet,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);

  if (!context) {
    throw new Error("useFinance debe usarse dentro de FinanceProvider");
  }

  return context;
}
