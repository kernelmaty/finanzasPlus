import {
  addMonths,
  differenceInCalendarDays,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  subMonths,
} from "date-fns";

import type {
  AlertItem,
  CardSummary,
  EnrichedTransaction,
  ExpenseCategoryDatum,
  FinanceState,
  InsightItem,
  MonthlyTrendDatum,
  ProjectionSummary,
  SummaryMetrics,
  WalletGrowthDatum,
} from "@/lib/types";

const arsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat("es-AR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatCurrency(value: number) {
  return arsFormatter.format(value);
}

export function formatCompactCurrency(value: number) {
  return compactFormatter.format(value);
}

export function formatPercentage(value: number) {
  return `${value.toFixed(1)}%`;
}

export function formatDateLabel(value: string) {
  return format(parseISO(value), "dd MMM");
}

export function formatMonthLabel(value: string) {
  const [year, month] = value.split("-").map(Number);
  return format(new Date(year, month - 1, 1), "MMM yyyy");
}

export function getCategoryById(state: FinanceState, categoryId: string) {
  return state.categories.find((category) => category.id === categoryId);
}

export function enrichTransactions(state: FinanceState): EnrichedTransaction[] {
  return [...state.transactions]
    .sort(
      (left, right) =>
        new Date(right.date).getTime() - new Date(left.date).getTime(),
    )
    .map((transaction) => {
      const category = getCategoryById(state, transaction.categoryId);

      return {
        ...transaction,
        categoryName: category?.name ?? "Sin categoría",
        categoryColor: category?.color ?? "#94a3b8",
        categoryIcon: category?.icon ?? "default",
      };
    });
}

export function getCurrentMonthMetrics(state: FinanceState): SummaryMetrics {
  const now = new Date();

  return state.transactions.reduce<SummaryMetrics>(
    (summary, transaction) => {
      if (!isSameMonth(parseISO(transaction.date), now)) {
        return summary;
      }

      if (transaction.type === "income") {
        summary.income += transaction.amount;
      } else {
        summary.expenses += transaction.amount;
      }

      summary.balance = summary.income - summary.expenses;

      return summary;
    },
    { income: 0, expenses: 0, balance: 0 },
  );
}

export function getExpenseByCategory(
  state: FinanceState,
): ExpenseCategoryDatum[] {
  const now = new Date();
  const totals = new Map<string, number>();

  state.transactions.forEach((transaction) => {
    if (
      transaction.type !== "expense" ||
      !isSameMonth(parseISO(transaction.date), now)
    ) {
      return;
    }

    totals.set(
      transaction.categoryId,
      (totals.get(transaction.categoryId) ?? 0) + transaction.amount,
    );
  });

  return [...totals.entries()]
    .map(([categoryId, value]) => {
      const category = getCategoryById(state, categoryId);

      return {
        name: category?.name ?? "Sin categoría",
        value,
        color: category?.color ?? "#94a3b8",
      };
    })
    .sort((left, right) => right.value - left.value);
}

export function getMonthlyTrend(
  state: FinanceState,
  months = 6,
): MonthlyTrendDatum[] {
  return Array.from({ length: months }, (_, index) => {
    const targetMonth = subMonths(startOfMonth(new Date()), months - index - 1);
    const label = format(targetMonth, "MMM");

    let income = 0;
    let expenses = 0;

    state.transactions.forEach((transaction) => {
      if (!isSameMonth(parseISO(transaction.date), targetMonth)) {
        return;
      }

      if (transaction.type === "income") {
        income += transaction.amount;
      } else {
        expenses += transaction.amount;
      }
    });

    return {
      month: label,
      income,
      expenses,
      balance: income - expenses,
    };
  });
}

export function getRecentTransactions(state: FinanceState, limit = 6) {
  return enrichTransactions(state).slice(0, limit);
}

export function getCardSummaries(state: FinanceState): CardSummary[] {
  const currentKey = format(new Date(), "yyyy-MM");

  return state.creditCards.map((card) => {
    const unpaid = state.installments.filter(
      (installment) =>
        installment.creditCardId === card.id && !installment.isPaid,
    );

    const currentMonthDue = unpaid
      .filter((installment) => installment.dueMonth === currentKey)
      .reduce((total, installment) => total + installment.amount, 0);

    const pendingTotal = unpaid.reduce(
      (total, installment) => total + installment.amount,
      0,
    );

    const nextDueMonth =
      unpaid
        .map((installment) => installment.dueMonth)
        .sort((left, right) => left.localeCompare(right))[0] ?? null;

    return {
      card,
      currentMonthDue,
      pendingTotal,
      nextDueMonth,
    };
  });
}

export function getWalletGrowthSeries(
  state: FinanceState,
  months = 6,
): WalletGrowthDatum[] {
  return Array.from({ length: months }, (_, index) => {
    const labelDate = addMonths(startOfMonth(new Date()), index);
    const total = state.wallets.reduce((sum, wallet) => {
      const factor = (wallet.monthlyYieldRate / 100 + 1) ** index;
      return sum + wallet.balance * factor;
    }, 0);

    return {
      month: format(labelDate, "MMM"),
      total,
    };
  });
}

export function getNextMonthProjection(
  state: FinanceState,
  months = 3,
): ProjectionSummary {
  const buckets = Array.from({ length: months }, (_, index) =>
    subMonths(startOfMonth(new Date()), index),
  );

  const totals = buckets.map((targetMonth) => {
    let income = 0;
    let expenses = 0;

    state.transactions.forEach((transaction) => {
      if (!isSameMonth(parseISO(transaction.date), targetMonth)) {
        return;
      }

      if (transaction.type === "income") {
        income += transaction.amount;
      } else {
        expenses += transaction.amount;
      }
    });

    return { income, expenses };
  });

  const projectedIncome =
    totals.reduce((sum, total) => sum + total.income, 0) / buckets.length;
  const projectedExpenses =
    totals.reduce((sum, total) => sum + total.expenses, 0) / buckets.length;

  return {
    projectedIncome,
    projectedExpenses,
    projectedBalance: projectedIncome - projectedExpenses,
    coverageMonths: months,
  };
}

export function getAlerts(state: FinanceState): AlertItem[] {
  const alerts: AlertItem[] = [];
  const currentMetrics = getCurrentMonthMetrics(state);
  const previousMonth = subMonths(new Date(), 1);
  const previousExpenses = state.transactions
    .filter(
      (transaction) =>
        transaction.type === "expense" &&
        isSameMonth(parseISO(transaction.date), previousMonth),
    )
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  getCardSummaries(state).forEach((summary) => {
    if (!summary.currentMonthDue) {
      return;
    }

    const dueDate = new Date();
    dueDate.setDate(summary.card.dueDay);
    const daysLeft = differenceInCalendarDays(dueDate, new Date());

    if (daysLeft >= 0 && daysLeft <= 7) {
      alerts.push({
        id: `card-${summary.card.id}`,
        level: daysLeft <= 3 ? "high" : "medium",
        title: `Vence ${summary.card.name}`,
        description: `Tenés ${formatCurrency(summary.currentMonthDue)} a pagar en ${daysLeft} días.`,
        context: `Cierre ${summary.card.closingDay} · vence ${summary.card.dueDay}`,
      });
    }
  });

  if (
    previousExpenses > 0 &&
    currentMetrics.expenses > previousExpenses * 1.15
  ) {
    const variation =
      ((currentMetrics.expenses - previousExpenses) / previousExpenses) * 100;

    alerts.push({
      id: "high-expense",
      level: "medium",
      title: "Suba fuerte de gastos",
      description: `Este mes gastaste ${variation.toFixed(0)}% más que el anterior.`,
      context: "Revisá comida, suscripciones y compras con tarjeta.",
    });
  }

  const walletBalance = state.wallets.reduce(
    (sum, wallet) => sum + wallet.balance,
    0,
  );

  if (walletBalance < Math.max(120000, currentMetrics.expenses * 0.25)) {
    alerts.push({
      id: "low-balance",
      level: "high",
      title: "Liquidez ajustada",
      description: `Tus billeteras tienen ${formatCurrency(walletBalance)} disponibles.`,
      context: "Podrías necesitar cubrir gastos fijos con anticipación.",
    });
  }

  return alerts;
}

export function getInsights(state: FinanceState): InsightItem[] {
  const now = new Date();
  const previousMonth = subMonths(now, 1);

  const categoryDeltas = state.categories
    .filter((category) => category.type === "expense")
    .map((category) => {
      const current = state.transactions
        .filter(
          (transaction) =>
            transaction.categoryId === category.id &&
            transaction.type === "expense" &&
            isSameMonth(parseISO(transaction.date), now),
        )
        .reduce((sum, transaction) => sum + transaction.amount, 0);

      const previous = state.transactions
        .filter(
          (transaction) =>
            transaction.categoryId === category.id &&
            transaction.type === "expense" &&
            isSameMonth(parseISO(transaction.date), previousMonth),
        )
        .reduce((sum, transaction) => sum + transaction.amount, 0);

      return {
        category,
        current,
        previous,
        change:
          previous > 0 ? ((current - previous) / previous) * 100 : current > 0 ? 100 : 0,
      };
    })
    .sort((left, right) => right.change - left.change);

  const topIncrease = categoryDeltas.find(
    (item) => item.current > 0 && item.previous > 0 && item.change > 10,
  );

  const projection = getNextMonthProjection(state);
  const walletYield = state.wallets.reduce(
    (sum, wallet) => sum + wallet.balance * (wallet.monthlyYieldRate / 100),
    0,
  );

  const insights: InsightItem[] = [];

  if (topIncrease) {
    insights.push({
      id: "insight-category",
      title: `Gastaste ${topIncrease.change.toFixed(0)}% más en ${topIncrease.category.name}`,
      description: `Pasaste de ${formatCurrency(topIncrease.previous)} a ${formatCurrency(topIncrease.current)} respecto al mes pasado.`,
      tone: "warning",
    });
  }

  insights.push({
    id: "insight-projection",
    title:
      projection.projectedBalance >= 0
        ? "La proyección del próximo mes sigue positiva"
        : "La proyección del próximo mes queda en rojo",
    description: `Promediando los últimos ${projection.coverageMonths} meses, el balance esperado es ${formatCurrency(projection.projectedBalance)}.`,
    tone: projection.projectedBalance >= 0 ? "positive" : "warning",
  });

  insights.push({
    id: "insight-yield",
    title: "Tus billeteras podrían generar rendimiento adicional",
    description: `Con los saldos actuales, el rendimiento mensual estimado ronda ${formatCurrency(walletYield)}.`,
    tone: "neutral",
  });

  return insights;
}

export function getUpcomingInstallments(state: FinanceState) {
  return [...state.installments].sort((left, right) =>
    left.dueMonth.localeCompare(right.dueMonth),
  );
}
