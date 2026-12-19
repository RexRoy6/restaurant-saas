"use client";

import {
  ChevronRight,
  CircleCheckBig,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";

import {
  usePaidPendingChecks,
} from "../hooks/usePaidPendingChecks";

function formatDate(
  value: string,
): string {
  return new Intl.DateTimeFormat(
    "es-MX",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(new Date(value));
}

export default function PaidPendingChecksManager() {
  const {
    checks,
    loading,
    error,
    loadChecks,
  } = usePaidPendingChecks();

  if (loading) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-2xl border border-pos-border bg-pos-surface p-8 text-center shadow-sm">
        <LoaderCircle size={28} className="animate-spin text-pos-accent" aria-hidden="true" />
        <p className="text-sm text-gray-600">
          Cargando órdenes pagadas pendientes...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p>{error}</p>

        <button
          type="button"
          onClick={() => void loadChecks()}
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-red-500 sm:w-auto"
        >
          <RefreshCw size={17} aria-hidden="true" />
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="paid-pending-checks-title"
      className="min-w-0 rounded-2xl border border-pos-border bg-pos-surface text-pos-foreground shadow-sm"
    >
      <header className="flex items-start gap-3 rounded-t-2xl border-b border-pos-border bg-pos-background px-4 py-4 sm:items-center sm:px-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent">
          <CircleCheckBig size={21} aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 id="paid-pending-checks-title" className="text-lg font-bold leading-snug">
            Pagadas pendientes
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Cuentas pagadas con órdenes pendientes de entregar.
          </p>
        </div>

        <span className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-full bg-pos-selected px-3 py-1 text-sm font-bold tabular-nums text-pos-accent" aria-label={`${checks.length} cuentas`}>
          {checks.length}
        </span>
      </header>

      {checks.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-12 text-center sm:py-16">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
            <CircleCheckBig size={28} aria-hidden="true" />
          </div>
          <p className="font-semibold">
            No hay órdenes pagadas pendientes
          </p>
          <p className="max-w-xs text-sm text-gray-600">
            Las cuentas aparecerán aquí mientras todavía tengan órdenes por entregar.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 p-3 sm:p-5 md:grid-cols-2 xl:grid-cols-3">
          {checks.map((check) => (
            <li key={check.id} className="min-w-0">
              <Link
                href={`/company/orders/${check.id}`}
                className="group flex h-full min-h-[112px] min-w-0 flex-col gap-3 rounded-2xl border border-pos-border bg-pos-surface-muted p-4 text-left transition-colors hover:border-pos-active-border hover:bg-pos-selected focus-visible:ring-2 focus-visible:ring-pos-active-border focus-visible:ring-offset-2 active:border-pos-active-border active:bg-pos-selected"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent">
                    <CircleCheckBig size={21} aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-base font-bold leading-snug text-pos-foreground">
                      {check.name?.trim() || `Cuenta #${check.id}`}
                    </h3>
                    {check.name?.trim() && (
                      <p className="mt-1 text-xs font-medium text-gray-600">
                        Cuenta #{check.id}
                      </p>
                    )}
                  </div>

                  <ChevronRight size={20} className="mt-2 shrink-0 text-pos-accent" aria-hidden="true" />
                </div>

                {check.note && (
                  <p className="whitespace-pre-wrap break-words rounded-lg bg-pos-surface px-3 py-2 text-sm text-gray-700">
                    {check.note}
                  </p>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-pos-border pt-3">
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    <CircleCheckBig size={13} aria-hidden="true" />
                    Pagada
                  </span>

                  {check.closedAt && (
                    <p className="text-xs text-gray-600">
                      Pagada {formatDate(check.closedAt)}
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}