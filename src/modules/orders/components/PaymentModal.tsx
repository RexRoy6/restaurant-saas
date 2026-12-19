"use client";
import { useEffect, useRef, useState } from "react";
import {
  Banknote,
  CreditCard,
  Landmark,
  CheckCircle2,
  LoaderCircle,
  ShieldAlert,
  WalletCards,
  X,
} from "lucide-react";

import type {
  CreatePaymentInput,
  PaymentMethod,
} from "../types/order";

type PaymentModalProps = {
  paymentStorageKey: string;
  onPaymentAttemptCleared: () => void;
  remainingInCents: number;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onPay: (
    input: CreatePaymentInput,
  ) => Promise<boolean>;
  onVerifyPayment?: (
    input: CreatePaymentInput,
  ) => Promise<"CONFIRMED" | "PENDING" | "MISMATCH">;
};

function formatCurrency(
  amountInCents: number,
) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(amountInCents / 100);
}
function readStoredPaymentAttempt(
  storageKey: string,
): CreatePaymentInput | null {
  const stored = sessionStorage.getItem(storageKey);

  if (stored === null) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(stored);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("idempotencyKey" in parsed) ||
      typeof parsed.idempotencyKey !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        parsed.idempotencyKey,
      ) ||
      !("amountInCents" in parsed) ||
      typeof parsed.amountInCents !== "number" ||
      !Number.isSafeInteger(parsed.amountInCents) ||
      parsed.amountInCents <= 0 ||
      !("paymentMethod" in parsed) ||
      (
        parsed.paymentMethod !== "CASH" &&
        parsed.paymentMethod !== "CARD" &&
        parsed.paymentMethod !== "TRANSFER"
      )
    ) {
      return null;
    }

    return {
      idempotencyKey: parsed.idempotencyKey,
      amountInCents: parsed.amountInCents,
      paymentMethod: parsed.paymentMethod,
    };
  } catch {
    return null;
  }
}

export default function PaymentModal({
  paymentStorageKey,
  onPaymentAttemptCleared,
  remainingInCents,
  saving,
  error,
  onClose,
  onPay,
  onVerifyPayment,
}: PaymentModalProps) {
  const [amount, setAmount] =
    useState("");

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState<PaymentMethod>("CASH");

  const [formError, setFormError] =
    useState("");

  const paymentAttemptRef = useRef<{
    idempotencyKey: string;
    amountInCents: number;
    paymentMethod: PaymentMethod;
  } | null>(null);
  const [storageReady, setStorageReady] = useState(false);
  const [paymentPendingVerification, setPaymentPendingVerification] =
    useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  useEffect(() => {
    setStorageReady(false);

    try {
      const storedValue = sessionStorage.getItem(
        paymentStorageKey,
      );

      if (storedValue !== null) {
        const attempt = readStoredPaymentAttempt(
          paymentStorageKey,
        );

        if (!attempt) {
          setFormError(
            "Existe un intento de pago guardado, " +
            "pero sus datos no son válidos. " +
            "No realices otro cobro hasta revisarlo.",
          );
          return;
        }

        paymentAttemptRef.current = attempt;
        setPaymentPendingVerification(true);
        setAmount(
          (attempt.amountInCents / 100).toFixed(2),
        );

        setPaymentMethod(attempt.paymentMethod);

        setFormError(
          "Se recuperó un intento de pago anterior. " +
          "Verifica su resultado antes de continuar.",
        );
      }

      setStorageReady(true);
    } catch {
      setFormError(
        "No se pudo acceder al almacenamiento " +
        "de intentos de pago.",
      );
    }
  }, [paymentStorageKey]);
  const handleClose = () => {
    if (saving) {
      return;
    }

    if (paymentAttemptRef.current !== null) {
      setFormError(
        "Ya se envió un intento de pago. " +
        "No cierres esta ventana hasta confirmar " +
        "si el pago fue registrado.",
      );
      return;
    }

    onClose();
  };

  const handlePayRemaining = () => {
    setAmount(
      (remainingInCents / 100).toFixed(2),
    );
  };
  const handleVerifyPayment = async () => {
    if (
      saving ||
      verifyingPayment ||
      !storageReady ||
      !paymentPendingVerification
    ) {
      return;
    }

    const attempt = paymentAttemptRef.current;

    if (!attempt || !onVerifyPayment) {
      setFormError(
        "No se puede verificar este intento de pago. " +
        "No realices otro cobro hasta revisarlo.",
      );
      return;
    }

    setVerifyingPayment(true);

    try {
      const result = await onVerifyPayment(attempt);

      if (result === "CONFIRMED") {
        try {
          sessionStorage.removeItem(paymentStorageKey);
        } catch {
          setFormError(
            "El pago fue confirmado, pero no se pudo " +
            "limpiar su registro local. " +
            "No intentes cobrar nuevamente.",
          );
          return;
        }

        paymentAttemptRef.current = null;
        setPaymentPendingVerification(false);
        setFormError("");

        onPaymentAttemptCleared();
        onClose();
        return;
      }

      if (result === "MISMATCH") {
        setFormError(
          "ALERTA: existe un pago con este identificador, " +
          "pero el monto o método no coincide. " +
          "No realices otro cobro. Solicita una revisión.",
        );
        return;
      }

      setFormError(
        "El pago todavía no se puede confirmar. " +
        "El intento permanece bloqueado. " +
        "No realices otro cobro hasta verificarlo.",
      );
    } catch {
      setFormError(
        "No se pudo consultar el estado del pago. " +
        "El intento permanece bloqueado. " +
        "Verifica tu conexión y vuelve a consultar.",
      );
    } finally {
      setVerifyingPayment(false);
    }
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (paymentAttemptRef.current !== null) {
      setFormError(
        "Ya existe un intento de pago pendiente. " +
        "Verifica su resultado antes de realizar otro cobro.",
      );
      return;
    }

    if (!storageReady) {
      setFormError(
        "No se ha podido verificar el intento " +
        "de pago guardado. No se enviará " +
        "ningún cobro.",
      );
      return;
    }

    setFormError("");

    const normalizedAmount =
      amount.trim().replace(",", ".");

    const amountAsNumber =
      Number(normalizedAmount);

    if (
      !Number.isFinite(amountAsNumber) ||
      amountAsNumber <= 0
    ) {
      setFormError(
        "Ingresa un monto válido mayor a cero.",
      );
      return;
    }

    const amountInCents = Math.round(
      amountAsNumber * 100,
    );

    if (
      !Number.isSafeInteger(
        amountInCents,
      ) ||
      amountInCents <= 0
    ) {
      setFormError(
        "El monto ingresado no es válido.",
      );
      return;
    }

    if (
      amountInCents >
      remainingInCents
    ) {
      setFormError(
        "El pago no puede superar el saldo restante.",
      );
      return;
    }

    const attempt = {
      idempotencyKey: crypto.randomUUID(),
      amountInCents,
      paymentMethod,
    };

    try {
      sessionStorage.setItem(
        paymentStorageKey,
        JSON.stringify(attempt),
      );
    } catch {
      setFormError(
        "No se pudo guardar el intento de pago. " +
        "No se enviará el cobro para evitar duplicados.",
      );
      return;
    }

    paymentAttemptRef.current = attempt;
    setPaymentPendingVerification(true);

    const success = await onPay(attempt);

    if (success) {
      try {
        sessionStorage.removeItem(paymentStorageKey);
      } catch {
        setFormError(
          "El pago fue confirmado, pero no se pudo " +
          "limpiar su registro local. " +
          "No intentes cobrar nuevamente.",
        );
        return;
      }

      paymentAttemptRef.current = null;
      setPaymentPendingVerification(false);
      onPaymentAttemptCleared();
      onClose();
    } else {
      setFormError(
        "No se pudo confirmar el resultado del pago. " +
        "Es posible que ya se haya registrado. " +
        "No realices otro cobro hasta verificarlo.",
      );
    }
  };

  // Bloqueo de edición únicamente visual: no modifica el intento guardado.
  const fieldsLocked =
    saving || verifyingPayment || !storageReady || paymentPendingVerification;

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-modal-title"
        className="flex h-dvh w-full flex-col overflow-hidden bg-pos-background text-pos-foreground sm:h-auto sm:max-h-[92dvh] sm:max-w-lg sm:rounded-3xl sm:shadow-2xl"
      >
        <header className="flex shrink-0 items-center gap-3 border-b border-pos-border bg-pos-surface px-4 py-4 sm:px-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
            <WalletCards size={24} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 id="payment-modal-title" className="text-xl font-bold">
              Registrar pago
            </h3>
            <p className="text-sm text-gray-600">
              Pago parcial o liquidación de cuenta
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
            <div className="rounded-2xl border border-pos-border bg-pos-surface p-4">
              <p className="text-sm font-semibold text-gray-600">Saldo restante</p>
              <p className="mt-1 break-words text-3xl font-extrabold tabular-nums text-pos-accent">
                {formatCurrency(remainingInCents)}
              </p>
            </div>

            {!storageReady && !formError && (
              <div role="status" className="flex items-center gap-3 rounded-xl border border-pos-border bg-pos-surface p-3 text-sm text-gray-600">
                <LoaderCircle size={20} className="shrink-0 animate-spin text-pos-accent" aria-hidden="true" />
                Revisando intentos de pago...
              </div>
            )}

            {paymentPendingVerification && (
              <div role="status" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
                <div className="flex items-start gap-3">
                  <ShieldAlert size={23} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold">{saving ? "Registrando pago..." : "Pago pendiente de verificación"}</p>
                    <p className="mt-1 text-sm">
                      {saving ? "Espera la confirmación del cobro." : "Verifica el resultado del intento original. El monto y el método están bloqueados para evitar confusiones."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Importe: se mantiene la entrada decimal original */}
            <section className="rounded-2xl border border-pos-border bg-pos-surface p-4">
              <label htmlFor="payment-amount" className="block text-sm font-bold">
                Monto a pagar
              </label>
              <div className="mt-3 flex flex-wrap items-stretch gap-2">
                <div className="relative min-w-0 flex-[1_1_9rem]">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xl font-semibold text-pos-accent" aria-hidden="true">
                    $
                  </span>

                  <input
                    id="payment-amount"
                    type="text"
                    inputMode="decimal"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    disabled={fieldsLocked}
                    placeholder="0.00"
                    aria-describedby="payment-amount-help"
                    className="min-h-[60px] w-full rounded-xl border border-pos-border bg-pos-surface-muted py-3 pl-9 pr-3 text-2xl font-bold tabular-nums text-pos-foreground transition-colors placeholder:text-gray-400 focus:border-pos-active-border focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:bg-gray-100 disabled:text-gray-600"
                  />
                </div>

                <button
                  type="button"
                  onClick={handlePayRemaining}
                  disabled={fieldsLocked}
                  className="inline-flex min-h-12 flex-[0_1_auto] items-center justify-center rounded-xl border border-pos-active-border bg-pos-selected px-4 py-3 text-sm font-semibold text-pos-accent transition-colors hover:bg-pos-background focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Todo
                </button>
              </div>
              <p id="payment-amount-help" className="mt-2 text-xs leading-relaxed text-gray-600">
                Puedes registrar un pago parcial o liquidar el saldo.
              </p>
            </section>

            {/* Método de pago: las tres opciones y valores se conservan */}
            <section aria-labelledby="payment-method-title" className="rounded-2xl border border-pos-border bg-pos-surface p-4">
              <h4 id="payment-method-title" className="text-sm font-bold">
                Método de pago
              </h4>
              <div role="group" aria-labelledby="payment-method-title" className="mt-3 grid gap-2">
                <PaymentMethodButton
                  selected={paymentMethod === "CASH"}
                  icon={<Banknote size={22} aria-hidden="true" />}
                  label="Efectivo"
                  onClick={() => setPaymentMethod("CASH")}
                  disabled={fieldsLocked}
                />

                <PaymentMethodButton
                  selected={paymentMethod === "CARD"}
                  icon={<CreditCard size={22} aria-hidden="true" />}
                  label="Tarjeta"
                  onClick={() => setPaymentMethod("CARD")}
                  disabled={fieldsLocked}
                />

                <PaymentMethodButton
                  selected={paymentMethod === "TRANSFER"}
                  icon={<Landmark size={22} aria-hidden="true" />}
                  label="Transferencia"
                  onClick={() => setPaymentMethod("TRANSFER")}
                  disabled={fieldsLocked}
                />
              </div>
            </section>
          </div>

          {/* Acciones siempre visibles mientras se recorre el contenido */}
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

            {paymentPendingVerification && !saving ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleVerifyPayment}
                  disabled={
                    saving ||
                    verifyingPayment ||
                    !storageReady ||
                    !onVerifyPayment
                  }
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-amber-400 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900 transition-colors hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {verifyingPayment ? (
                    <LoaderCircle size={20} className="shrink-0 animate-spin" aria-hidden="true" />
                  ) : (
                    <ShieldAlert size={20} className="shrink-0" aria-hidden="true" />
                  )}
                  {verifyingPayment
                    ? "Verificando estado del pago..."
                    : "Verificar estado del pago"}
                </button>

                <p className="text-xs leading-relaxed text-amber-800">
                  Esta consulta no registra otro cobro.
                  El intento original permanece protegido
                  hasta confirmar su resultado.
                </p>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={
                saving ||
                !storageReady ||
                paymentPendingVerification ||
                remainingInCents <= 0
              }
              className={`${paymentPendingVerification && !saving ? "hidden" : "flex"} min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-pos-primary px-4 py-3 font-bold text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600`}
            >
              {saving ? (
                <LoaderCircle size={20} className="shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <WalletCards size={20} aria-hidden="true" />
              )}

              {saving
                ? "Registrando..."
                : paymentPendingVerification
                  ? "Pago pendiente de verificación"
                  : "Registrar pago"}
            </button>

            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              className="flex min-h-11 w-full items-center justify-center rounded-xl border border-pos-border bg-pos-surface px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-pos-surface-muted focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:cursor-not-allowed disabled:opacity-50"
            >
              {paymentPendingVerification ? "Cerrar" : "Cancelar"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}

type PaymentMethodButtonProps = {
  selected: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled: boolean;
};

function PaymentMethodButton({
  selected,
  icon,
  label,
  onClick,
  disabled,
}: PaymentMethodButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`flex min-h-[60px] w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:cursor-not-allowed disabled:opacity-70 ${
        selected
          ? "border-pos-active-border bg-pos-selected text-pos-accent"
          : "border-pos-border bg-pos-surface-muted text-gray-700 hover:border-pos-active-border"
      }`}
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-pos-primary text-pos-primary-foreground" : "bg-pos-surface text-pos-accent"}`}>
        {icon}
      </span>

      <span className="min-w-0 flex-1 break-words text-sm font-semibold">
        {label}
      </span>

      {selected ? (
        <CheckCircle2 size={22} className="shrink-0 text-pos-accent" aria-hidden="true" />
      ) : (
        <span className="h-5 w-5 shrink-0 rounded-full border border-gray-400" aria-hidden="true" />
      )}
    </button>
  );
}