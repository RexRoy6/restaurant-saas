
"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Coffee, LoaderCircle, Minus, Plus, X } from "lucide-react";

import {
  getProductModifierGroups,
} from "@/modules/products/services/productModifierGroups.service";

import type {
  ProductModifierGroupAssignment,
} from "@/modules/products/types/productModifierGroup";

import type { Product } from "@/modules/products/types/product";

export type ConfiguredOrderItem = {
  productId: number;
  productName: string;
  basePriceInCents: number;
  quantity: number;
  modifierOptionIds: number[];
  modifierSummary: string[];
  estimatedUnitPriceInCents: number;
};

type Props = {
  product: Product;
  onClose: () => void;
  onAdd: (item: ConfiguredOrderItem) => void;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value / 100);
}

export default function OrderProductModifiersModal({
  product,
  onClose,
  onAdd,
}: Props) {
  const [assignments, setAssignments] = useState<
    ProductModifierGroupAssignment[]
  >([]);

  const [selectedOptionIds, setSelectedOptionIds] =
    useState<number[]>([]);

  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const data =
          await getProductModifierGroups(product.id);

        if (active) {
          setAssignments(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los modificadores.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [product.id]);

  const availableAssignments = useMemo(
    () =>
      assignments.map((assignment) => ({
        ...assignment,
        group: {
          ...assignment.group,
          options: assignment.group.options.filter(
            (option) => option.isAvailable,
          ),
        },
      })),
    [assignments],
  );

  const toggleOption = (
    groupId: number,
    optionId: number,
    maxSelections: number,
  ) => {
    const group = availableAssignments.find(
      (assignment) => assignment.group.id === groupId,
    )?.group;

    if (!group) return;

    const groupOptionIds = new Set(
      group.options.map((option) => option.id),
    );

    setSelectedOptionIds((current) => {
      if (current.includes(optionId)) {
        return current.filter((id) => id !== optionId);
      }

      const selectedInGroup = current.filter(
        (id) => groupOptionIds.has(id),
      );

      if (maxSelections === 1) {
        return [
          ...current.filter(
            (id) => !groupOptionIds.has(id),
          ),
          optionId,
        ];
      }

      if (selectedInGroup.length >= maxSelections) {
        return current;
      }

      return [...current, optionId];
    });
  };

  const validationError = useMemo(() => {
    for (const assignment of availableAssignments) {
      const group = assignment.group;

      const selectedCount = group.options.filter(
        (option) =>
          selectedOptionIds.includes(option.id),
      ).length;

      if (
        selectedCount < group.minSelections ||
        selectedCount > group.maxSelections
      ) {
        return `Selecciona entre ${group.minSelections} y ${group.maxSelections} opciones de "${group.name}".`;
      }
    }

    return "";
  }, [availableAssignments, selectedOptionIds]);

  const selectedOptions = useMemo(
    () =>
      availableAssignments.flatMap(
        (assignment) =>
          assignment.group.options
            .filter((option) =>
              selectedOptionIds.includes(option.id),
            )
            .map((option) => ({
              option,
              groupName: assignment.group.name,
            })),
      ),
    [availableAssignments, selectedOptionIds],
  );

  const estimatedUnitPriceInCents =
    product.priceInCents +
    selectedOptions.reduce(
      (sum, entry) =>
        sum + entry.option.priceInCents,
      0,
    );

  const handleAdd = () => {
    if (loading || error || validationError) {
      return;
    }

    onAdd({
      productId: product.id,
      productName: product.name,
      basePriceInCents: product.priceInCents,
      quantity,
      modifierOptionIds: selectedOptions.map(
        (entry) => entry.option.id,
      ),
      modifierSummary: selectedOptions.map(
        (entry) =>
          `${entry.groupName}: ${entry.option.name}`,
      ),
      estimatedUnitPriceInCents,
    });
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 sm:p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="order-modifiers-title"
        className="flex h-dvh w-full flex-col overflow-hidden bg-pos-background text-pos-foreground sm:h-auto sm:max-h-[92dvh] sm:max-w-lg sm:rounded-3xl sm:shadow-2xl">
        <header className="flex shrink-0 items-center gap-3 border-b border-pos-border bg-pos-surface px-4 py-4 sm:px-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
            <Coffee size={24} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-gray-600">Personalizar producto</p>
            <h3 id="order-modifiers-title" className="break-words text-xl font-bold">{product.name}</h3>
            <p className="text-sm font-semibold text-pos-accent">{formatCurrency(product.priceInCents)}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 focus-visible:ring-2 focus-visible:ring-pos-active-border">
            <X size={20} />
          </button>
        </header>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {loading ? (
            <div role="status" className="flex flex-col items-center gap-3 py-12 text-sm text-gray-600">
              <LoaderCircle className="animate-spin text-pos-accent" size={28} />
              Cargando modificadores...
            </div>
          ) : error ? (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
          ) : availableAssignments.length === 0 ? (
            <div className="rounded-2xl bg-pos-surface p-5 text-sm text-gray-600">Este producto no requiere modificadores.</div>
          ) : (
            availableAssignments.map(({ group }) => {
              const selectedCount = group.options.filter((option) => selectedOptionIds.includes(option.id)).length;
              const complete = selectedCount >= group.minSelections && selectedCount <= group.maxSelections;
              return (
                <section key={group.id} className="space-y-3 rounded-2xl border border-pos-border bg-pos-surface p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-base font-bold">{group.name}</h4>
                      <p className="mt-1 text-sm text-gray-600">
                        {group.minSelections === group.maxSelections
                          ? `Selecciona ${group.minSelections} ${group.minSelections === 1 ? "opción" : "opciones"}`
                          : group.minSelections === 0
                            ? `Selecciona hasta ${group.maxSelections} opciones`
                            : `Selecciona entre ${group.minSelections} y ${group.maxSelections} opciones`}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${complete ? "bg-pos-selected text-pos-accent" : "bg-amber-50 text-amber-800"}`}>
                      {complete && <Check size={13} aria-hidden="true" />}
                      {group.minSelections === 0 ? "Opcional" : complete ? "Completo" : "Obligatorio"}
                    </span>
                  </div>
                  {group.options.length === 0 ? (
                    <p className="text-sm text-amber-800">No hay opciones disponibles.</p>
                  ) : (
                    <div className="space-y-2">
                      {group.options.map((option) => {
                        const checked = selectedOptionIds.includes(option.id);
                        return (
                          <label key={option.id} className={`relative flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 transition-colors focus-within:ring-2 focus-within:ring-pos-active-border ${checked ? "border-pos-active-border bg-pos-selected" : "border-gray-200 bg-pos-surface-muted hover:border-pos-primary"}`}>
                            <input className="sr-only" type={group.maxSelections === 1 ? "radio" : "checkbox"} name={`modifier-group-${group.id}`} checked={checked} onChange={() => toggleOption(group.id, option.id, group.maxSelections)} />
                            <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center border ${group.maxSelections === 1 ? "rounded-full" : "rounded-md"} ${checked ? "border-pos-active-border bg-pos-primary text-pos-primary-foreground" : "border-gray-400 bg-pos-surface"}`}>
                              {checked && <Check size={15} strokeWidth={3} />}
                            </span>
                            <span className="min-w-0 flex-1 break-words text-sm font-medium">{option.name}</span>
                            <span className={`shrink-0 text-xs font-semibold ${option.priceInCents === 0 ? "text-gray-600" : "text-pos-accent"}`}>
                              {option.priceInCents === 0 ? "Incluido" : `+${formatCurrency(option.priceInCents)}`}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  <p className="text-xs text-gray-600">{selectedCount} de {group.maxSelections} seleccionadas</p>
                </section>
              );
            })
          )}
        </div>
        <footer className="shrink-0 space-y-3 border-t border-pos-border bg-pos-surface px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Cantidad</span>
            <div className="flex items-center gap-3 rounded-xl bg-pos-background p-1">
              <button type="button" aria-label="Disminuir cantidad" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 bg-pos-surface disabled:opacity-40"><Minus size={19} /></button>
              <span className="min-w-6 text-center text-lg font-bold tabular-nums">{quantity}</span>
              <button type="button" aria-label="Aumentar cantidad" onClick={() => setQuantity((value) => value + 1)} className="flex h-11 w-11 items-center justify-center rounded-lg bg-pos-primary text-pos-primary-foreground"><Plus size={19} /></button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-gray-600">Subtotal estimado</span>
            <span aria-live="polite" className="text-2xl font-bold tabular-nums text-pos-accent">{formatCurrency(estimatedUnitPriceInCents * quantity)}</span>
          </div>
          {validationError && !loading && !error && <p className="text-xs text-amber-800">{validationError}</p>}
          <button type="button" onClick={handleAdd} disabled={loading || Boolean(error) || Boolean(validationError)} className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-pos-primary px-4 py-3 font-semibold text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600">
            <Plus size={20} aria-hidden="true" /> Agregar al pedido
          </button>
        </footer>
      </div>
    </div>
  );
}
