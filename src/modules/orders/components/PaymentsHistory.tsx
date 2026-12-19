import {
  Banknote,
  CreditCard,
  Landmark,
  ReceiptText,
} from "lucide-react";

import type {
  Payment,
  PaymentMethod,
} from "../types/order";

type PaymentsHistoryProps = {
  payments: Payment[];
};

function formatCurrency(
  amountInCents: number,
) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(amountInCents / 100);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(
    "es-MX",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(new Date(value));
}

function getPaymentMethodLabel(
  method: PaymentMethod,
) {
  switch (method) {
    case "CASH":
      return "Efectivo";

    case "CARD":
      return "Tarjeta";

    case "TRANSFER":
      return "Transferencia";
  }
}

function PaymentMethodIcon({
  method,
}: {
  method: PaymentMethod;
}) {
  switch (method) {
    case "CASH":
      return <Banknote size={21} aria-hidden="true" />;

    case "CARD":
      return <CreditCard size={21} aria-hidden="true" />;

    case "TRANSFER":
      return <Landmark size={21} aria-hidden="true" />;
  }
}

export default function PaymentsHistory({
  payments,
}: PaymentsHistoryProps) {
  return (
    <section
      aria-label="Historial de pagos"
      className="min-w-0 rounded-2xl border border-pos-border bg-pos-surface text-pos-foreground shadow-sm"
    >
      {/* Encabezado */}
      <header className="flex items-center gap-3 rounded-t-2xl border-b border-pos-border bg-pos-background px-4 py-4 sm:px-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent">
          <ReceiptText size={22} aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold">
            Historial de pagos
          </h2>

          <p className="mt-0.5 text-sm text-gray-600">
            {payments.length}{" "}
            {payments.length === 1
              ? "pago registrado"
              : "pagos registrados"}
          </p>
        </div>
      </header>

      {payments.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-10 text-center sm:py-14">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
            <ReceiptText size={28} aria-hidden="true" />
          </div>

          <p className="font-semibold">
            Todavía no hay pagos registrados
          </p>

          <p className="max-w-xs text-sm text-gray-600">
            Los pagos de esta cuenta aparecerán aquí.
          </p>
        </div>
      ) : (
        <ul className="space-y-3 p-3 sm:p-5">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-pos-border bg-pos-surface-muted p-3 sm:p-4"
            >
              <div className="flex min-w-0 flex-[1_1_10rem] items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent">
                  <PaymentMethodIcon
                    method={payment.paymentMethod}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-words text-base font-semibold leading-snug">
                    {getPaymentMethodLabel(
                      payment.paymentMethod,
                    )}
                  </p>

                  <p className="mt-1 break-words text-xs text-gray-600 sm:text-sm">
                    {formatDate(payment.paidAt)}
                  </p>
                </div>
              </div>

              <p className="ml-auto max-w-full break-words text-lg font-bold tabular-nums text-pos-accent sm:text-xl">
                {formatCurrency(payment.amountInCents)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}