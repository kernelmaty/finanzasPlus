"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Pencil, Search, Trash2, Wallet2 } from "lucide-react";

import { useFinance } from "@/components/providers/finance-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getIcon } from "@/lib/icon-map";
import { enrichTransactions, formatCurrency, formatDateLabel } from "@/lib/finance";
import type { CategoryInput, TransactionInput } from "@/lib/types";

const iconOptions = [
  "food",
  "groceries",
  "health",
  "housing",
  "mobility",
  "subscriptions",
  "salary",
  "freelance",
  "wallet",
  "savings",
  "default",
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

const initialTransaction: TransactionInput = {
  amount: 0,
  categoryId: "",
  date: today(),
  type: "expense",
  paymentMethod: "wallet",
  notes: "",
  inflationRate: null,
  walletId: null,
  creditCardId: null,
  installmentsCount: null,
};

const initialCategory: CategoryInput = {
  name: "",
  type: "expense",
  color: "#0f766e",
  icon: "default",
  isDefault: false,
};

export function TransactionsWorkspace() {
  const {
    data,
    categories,
    wallets,
    creditCards,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    upsertCategory,
    deleteCategory,
  } = useFinance();
  const [form, setForm] = useState<TransactionInput>(initialTransaction);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState<CategoryInput>(initialCategory);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const enriched = useMemo(() => enrichTransactions(data), [data]);
  const filtered = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    if (!query) {
      return enriched;
    }

    return enriched.filter((transaction) =>
      `${transaction.notes} ${transaction.categoryName} ${transaction.paymentMethod}`
        .toLowerCase()
        .includes(query),
    );
  }, [deferredSearch, enriched]);

  const typedCategories = categories.filter(
    (category) => category.type === form.type,
  );

  async function handleTransactionSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (editingId) {
      await updateTransaction(editingId, form);
    } else {
      await addTransaction(form);
    }

    setForm(initialTransaction);
    setEditingId(null);
  }

  async function handleCategorySubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await upsertCategory(categoryForm, editingCategoryId ?? undefined);
    setCategoryForm(initialCategory);
    setEditingCategoryId(null);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>
              {editingId ? "Editar movimiento" : "Nuevo movimiento"}
            </CardTitle>
            <CardDescription>
              Cargá ingresos y gastos con método de pago, categoría e inflación opcional.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleTransactionSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="type">Tipo</Label>
                  <Select
                    id="type"
                    value={form.type}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        type: event.target.value === "income" ? "income" : "expense",
                        categoryId: "",
                      }))
                    }
                  >
                    <option value="expense">Gasto</option>
                    <option value="income">Ingreso</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="amount">Monto</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amount}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        amount: Number(event.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="category">Categoría</Label>
                  <Select
                    id="category"
                    value={form.categoryId}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        categoryId: event.target.value,
                      }))
                    }
                  >
                    <option value="">Seleccionar</option>
                    {typedCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="date">Fecha</Label>
                  <Input
                    id="date"
                    type="date"
                    value={form.date}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, date: event.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="paymentMethod">Método de pago</Label>
                  <Select
                    id="paymentMethod"
                    value={form.paymentMethod}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        paymentMethod:
                          event.target.value === "cash" ||
                          event.target.value === "debit_card" ||
                          event.target.value === "credit_card" ||
                          event.target.value === "wallet"
                            ? event.target.value
                            : "wallet",
                      }))
                    }
                  >
                    <option value="cash">Efectivo</option>
                    <option value="debit_card">Tarjeta débito</option>
                    <option value="credit_card">Tarjeta crédito</option>
                    <option value="wallet">Billetera virtual</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="inflationRate">Inflación % opcional</Label>
                  <Input
                    id="inflationRate"
                    type="number"
                    step="0.1"
                    value={form.inflationRate ?? ""}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        inflationRate:
                          event.target.value === ""
                            ? null
                            : Number(event.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              {form.paymentMethod === "wallet" && wallets.length ? (
                <div>
                  <Label htmlFor="walletId">Billetera</Label>
                  <Select
                    id="walletId"
                    value={form.walletId ?? ""}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        walletId: event.target.value || null,
                      }))
                    }
                  >
                    <option value="">No asociar</option>
                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id}>
                        {wallet.name}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}

              {form.paymentMethod === "credit_card" && creditCards.length ? (
                <div className="rounded-[24px] border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800">
                  Para compras en cuotas conviene usar la vista{" "}
                  <strong>Tarjetas</strong>, así también se genera el plan de
                  vencimientos.
                </div>
              ) : null}

              <div>
                <Label htmlFor="notes">Detalle</Label>
                <Textarea
                  id="notes"
                  placeholder="Ej: súper, sueldo, arreglo del auto..."
                  value={form.notes}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, notes: event.target.value }))
                  }
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <Button type="submit">
                  {editingId ? "Guardar cambios" : "Agregar movimiento"}
                </Button>
                {editingId ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setEditingId(null);
                      setForm(initialTransaction);
                    }}
                  >
                    Cancelar edición
                  </Button>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {editingCategoryId ? "Editar categoría" : "Categorías editables"}
            </CardTitle>
            <CardDescription>
              Ajustá nombres, color e ícono según tu propia taxonomía financiera.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleCategorySubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="categoryName">Nombre</Label>
                  <Input
                    id="categoryName"
                    value={categoryForm.name}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="categoryType">Tipo</Label>
                  <Select
                    id="categoryType"
                    value={categoryForm.type}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        type: event.target.value === "income" ? "income" : "expense",
                      }))
                    }
                  >
                    <option value="expense">Gasto</option>
                    <option value="income">Ingreso</option>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-[1fr_0.6fr]">
                <div>
                  <Label htmlFor="categoryIcon">Ícono</Label>
                  <Select
                    id="categoryIcon"
                    value={categoryForm.icon}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        icon: event.target.value,
                      }))
                    }
                  >
                    {iconOptions.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="categoryColor">Color</Label>
                  <Input
                    id="categoryColor"
                    type="color"
                    value={categoryForm.color}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        color: event.target.value,
                      }))
                    }
                    className="h-11 p-2"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button type="submit">
                  {editingCategoryId ? "Guardar categoría" : "Agregar categoría"}
                </Button>
                {editingCategoryId ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setEditingCategoryId(null);
                      setCategoryForm(initialCategory);
                    }}
                  >
                    Cancelar
                  </Button>
                ) : null}
              </div>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              {categories.map((category) => {
                const Icon = getIcon(category.icon);
                return (
                  <button
                    type="button"
                    key={category.id}
                    onClick={() => {
                      setEditingCategoryId(category.id);
                      setCategoryForm({
                        name: category.name,
                        type: category.type,
                        color: category.color,
                        icon: category.icon,
                        isDefault: category.isDefault,
                      });
                    }}
                    className="group inline-flex items-center gap-3 rounded-full border bg-white/70 px-4 py-2 text-sm"
                  >
                    <span
                      className="rounded-full p-2"
                      style={{ backgroundColor: `${category.color}18` }}
                    >
                      <Icon className="size-4" style={{ color: category.color }} />
                    </span>
                    <span>{category.name}</span>
                    <Badge variant={category.type === "income" ? "positive" : "info"}>
                      {category.type === "income" ? "Ingreso" : "Gasto"}
                    </Badge>
                    {!category.isDefault ? (
                      <span
                        onClick={(event) => {
                          event.stopPropagation();
                          void deleteCategory(category.id);
                        }}
                        className="rounded-full p-1 text-rose-600 opacity-0 transition group-hover:opacity-100"
                      >
                        <Trash2 className="size-4" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <CardTitle>Historial de movimientos</CardTitle>
              <CardDescription>
                Buscá rápido y editá sin perder trazabilidad.
              </CardDescription>
            </div>
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <Input
                className="pl-9"
                placeholder="Buscar por detalle o categoría"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filtered.length ? (
            filtered.map((transaction) => {
              const Icon = getIcon(transaction.categoryIcon);

              return (
                <div
                  key={transaction.id}
                  className="rounded-[28px] border bg-white/65 px-4 py-4"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-3">
                      <div
                        className="rounded-2xl p-3"
                        style={{ backgroundColor: `${transaction.categoryColor}18` }}
                      >
                        <Icon
                          className="size-4.5"
                          style={{ color: transaction.categoryColor }}
                        />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-foreground">
                            {transaction.notes || transaction.categoryName}
                          </p>
                          <Badge
                            variant={
                              transaction.type === "income" ? "positive" : "info"
                            }
                          >
                            {transaction.type === "income" ? "Ingreso" : "Gasto"}
                          </Badge>
                          <Badge variant="neutral">
                            {transaction.paymentMethod === "cash"
                              ? "Efectivo"
                              : transaction.paymentMethod === "debit_card"
                                ? "Débito"
                                : transaction.paymentMethod === "credit_card"
                                  ? "Crédito"
                                  : "Billetera"}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted">
                          {transaction.categoryName} · {formatDateLabel(transaction.date)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="mr-2 text-right">
                        <p
                          className={`text-sm font-semibold ${
                            transaction.type === "income"
                              ? "text-emerald-700"
                              : "text-rose-700"
                          }`}
                        >
                          {transaction.type === "income" ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </p>
                        {transaction.inflationRate ? (
                          <p className="text-xs text-muted">
                            Ajuste {transaction.inflationRate.toFixed(1)}%
                          </p>
                        ) : null}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingId(transaction.id);
                          setForm({
                            amount: transaction.amount,
                            categoryId: transaction.categoryId,
                            date: transaction.date,
                            type: transaction.type,
                            paymentMethod: transaction.paymentMethod,
                            notes: transaction.notes,
                            inflationRate: transaction.inflationRate ?? null,
                            walletId: transaction.walletId ?? null,
                            creditCardId: transaction.creditCardId ?? null,
                            installmentsCount: transaction.installmentsCount ?? null,
                          });
                        }}
                      >
                        <Pencil className="size-4" />
                        Editar
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => void deleteTransaction(transaction.id)}
                      >
                        <Trash2 className="size-4" />
                        Borrar
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <EmptyState
              title="No encontramos movimientos"
              description="Probá con otro texto de búsqueda o cargá nuevos registros."
              icon={<Wallet2 className="size-5" />}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
