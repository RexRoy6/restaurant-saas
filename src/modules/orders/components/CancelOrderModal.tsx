"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Ban,
  LoaderCircle,
  X,
} from "lucide-react";

import type {
  CancelOrderInput,
} from "../types/order";

type CancelOrderModalProps = {
  orderId: number;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onCancel: (
    orderId: number,
    input: CancelOrderInput,
  ) => Promise<boolean>;
};

export default function CancelOrderModal({
  orderId,
  saving,
  error,
  onClose,
  onCancel,
}: CancelOrderModalProps) {
  const [reason, setReason] =
    useState("");

  const [formError, setFormError] =
    useState("");

  const handleClose = () => {
    if (saving) {
      return;
    }

    onClose();
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setFormError("");

    const trimmedReason =
      reason.trim();

    if (!trimmedReason) {
      setFormError(
        "Escribe el motivo de la cancelación.",
      );
      return;
    }

    if (trimmedReason.length > 500) {
      setFormError(
        "El motivo no puede superar los 500 caracteres.",
      );
      return;
    }

    const success = await onCancel(
      orderId,
      {
        reason: trimmedReason,
      },
    );

    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-order-title"
        className="flex h-dvh w-full flex-col overflow-hidden bg-pos-background text-pos-foreground sm:h-auto sm:max-h-[92dvh] sm:max-w-lg sm:rounded-3xl sm:shadow-2xl"
      >
        <header className="flex shrink-0 items-center gap-3 border-b border-pos-border bg-pos-surface px-4 py-4 sm:px-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <AlertTriangle size={24} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 id="cancel-order-title" className="text-xl font-bold">
              Cancelar orden
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Orden #{orderId}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            aria-label="Cerrar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6">
            <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
              <AlertTriangle size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-semibold">Confirma la cancelación</p>
                <p className="mt-1 text-sm">
                  Esta acción cancelará la orden y dejará registrado el motivo.
                </p>
              </div>
            </div>

            <section className="rounded-2xl border border-pos-border bg-pos-surface p-4">
              <label
                htmlFor="cancel-order-reason"
                className="mb-3 block text-sm font-bold"
              >
                Motivo de cancelación
              </label>

              <textarea
                id="cancel-order-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={500}
                rows={4}
                disabled={saving}
                aria-required="true"
                aria-describedby="cancel-order-reason-help"
                placeholder="Ej. El cliente cambió de opinión"
                className="w-full resize-y rounded-xl border border-pos-border bg-pos-surface-muted px-3 py-3 text-base leading-relaxed text-pos-foreground transition-colors placeholder:text-gray-500 focus:border-pos-active-border focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:bg-gray-100 disabled:text-gray-600"
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <p id="cancel-order-reason-help" className="text-gray-600">
                  El motivo es obligatorio.
                </p>
                <p className="font-medium tabular-nums text-gray-600">
                  {reason.length}/500
                </p>
              </div>
            </section>
          </div>

          {/* Acciones visibles incluso al desplazarse por el contenido */}
          <footer className="shrink-0 space-y-3 border-t border-pos-border bg-pos-surface px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            {formError && (
              <div role="alert" className="max-h-28 overflow-y-auto rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            {!formError && error && (
              <div role="alert" className="max-h-28 overflow-y-auto rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={20} className="shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <Ban size={20} aria-hidden="true" />
              )}

              {saving
                ? "Cancelando..."
                : "Cancelar orden"}
            </button>

            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              className="flex min-h-11 w-full items-center justify-center rounded-xl border border-pos-border bg-pos-surface px-4 py-2.5 text-sm font-semibold text-pos-accent transition-colors hover:bg-pos-selected focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:cursor-not-allowed disabled:opacity-50"
            >
              Volver
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}