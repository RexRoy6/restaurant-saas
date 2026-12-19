"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

import {
    ArrowLeft,
    Banknote,
    LoaderCircle,
    CreditCard,
    Plus,
    ReceiptText,
    WalletCards,
} from "lucide-react";

import { useCheck } from "../hooks/useCheck";
import CreateOrderModal from "./CreateOrderModal";
import OrderCard from "./OrderCard";
import CancelOrderModal from "./CancelOrderModal";
import PaymentModal from "./PaymentModal";
import PaymentsHistory from "./PaymentsHistory";
import CancelCheckModal from "./CancelCheckModal";
import { getCheck } from "../services/orders.service";

type CheckDetailProps = {
    checkId: number;
};

function formatCurrency(
    amountInCents: number,
) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
    }).format(amountInCents / 100);
}

function formatDate(
    value: string,
) {
    return new Intl.DateTimeFormat(
        "es-MX",
        {
            dateStyle: "medium",
            timeStyle: "short",
        },
    ).format(new Date(value));
}

export default function CheckDetail({
    checkId,
}: CheckDetailProps) {
    const {
        check,
        loading,
        saving,
        error,
        syncError,
        getDataVersion,
        syncVerifiedCheck,
        addOrder,
        changeOrderStatus,
        cancelExistingOrder,
        addPayment,
        clearError,
        cancelCurrentCheck,
    } = useCheck(checkId);

    const [
        showOrderModal,
        setShowOrderModal,
    ] = useState(false);
    const [
        cancellingOrderId,
        setCancellingOrderId,
    ] = useState<number | null>(null);
    const [
        showPaymentModal,
        setShowPaymentModal,
    ] = useState(false);
    const [
        hasPendingPaymentAttempt,
        setHasPendingPaymentAttempt,
    ] = useState(false);
    const [
        paymentStorageError,
        setPaymentStorageError,
    ] = useState(false);
    useEffect(() => {
        const storageKey =
            check
                ? `payment-attempt:${check.companyId}:${check.id}`
                : null;

        const timeoutId = window.setTimeout(() => {
            if (!storageKey) {
                setHasPendingPaymentAttempt(false);
                setPaymentStorageError(false);
                return;
            }

            try {
                const storedAttempt =
                    window.sessionStorage.getItem(storageKey);
                setHasPendingPaymentAttempt(storedAttempt !== null);
                setPaymentStorageError(false);
            } catch (error) {
                console.error(
                    "No se pudo consultar el intento de pago guardado:",
                    error,
                );
                setHasPendingPaymentAttempt(true);
                setPaymentStorageError(true);
            }
        }, 0);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [check]);


    const [
        showCancelCheckModal,
        setShowCancelCheckModal,
    ] = useState(false);

    if (loading) {
        return (
            <div role="status" className="flex flex-col items-center gap-3 rounded-2xl border border-pos-border bg-pos-surface p-8 text-center shadow-sm">
                <LoaderCircle size={28} className="animate-spin text-pos-accent" aria-hidden="true" />
                <p className="text-sm text-gray-600">
                    Cargando cuenta...
                </p>
            </div>
        );
    }

    if (error && !check) {
        return (
            <div className="space-y-4">
                <Link
                    href="/company/orders"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-pos-accent transition-colors hover:bg-pos-selected focus-visible:ring-2 focus-visible:ring-pos-active-border"
                >
                    <ArrowLeft size={17} />
                    Volver a órdenes
                </Link>

                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            </div>
        );
    }

    if (!check) {
        return null;
    }
    const canCancelCheck =
        check.status === "OPEN" &&
        check.paidInCents === 0 &&
        check.orders.every(
            (order) =>
                order.status === "CANCELLED",
        );

    const handleVerifyPayment = async (
        attempt: Parameters<typeof addPayment>[0],
    ): Promise<"CONFIRMED" | "PENDING" | "MISMATCH"> => {
        if (checkId === null) {
            return "PENDING";
        }

        try {
            const expectedDataVersion = getDataVersion();
            const latestCheck = await getCheck(checkId);

            const matchingPayment = latestCheck.payments.find(
                (payment) =>
                    payment.idempotencyKey === attempt.idempotencyKey,
            );

            if (!matchingPayment) {
                return "PENDING";
            }

            if (
                matchingPayment.amountInCents !== attempt.amountInCents ||
                matchingPayment.paymentMethod !== attempt.paymentMethod
            ) {
                return "MISMATCH";
            }

            const synchronized = syncVerifiedCheck(
                latestCheck,
                expectedDataVersion,
            );

            if (!synchronized) {
                return "PENDING";
            }

            return "CONFIRMED";
        } catch (error) {
            console.error(
                "No se pudo verificar el estado del pago:",
                error,
            );

            return "PENDING";
        }
    };


    const handleCreateOrder = async (
        input: Parameters<
            typeof addOrder
        >[0],
    ) => {
        if (
            hasPendingPaymentAttempt ||
            paymentStorageError ||
            Boolean(syncError)
        ) {
            return false;
        }

        return addOrder(input);
    };

    return (
        <>
            <div className="space-y-4 text-pos-foreground sm:space-y-6">
                <Link
                    href={
                        check.status === "CLOSED"
                            ? "/company/orders/paid-pending"
                            : "/company/orders"
                    }
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-pos-border bg-pos-surface px-3 text-sm font-semibold text-pos-accent transition-colors hover:bg-pos-selected focus-visible:ring-2 focus-visible:ring-pos-active-border"
                >
                    <ArrowLeft size={18} aria-hidden="true" />
                    Volver a órdenes
                </Link>

                {syncError && (
                    <div
                        role="status"
                        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
                    >
                        <p className="font-semibold">Problema de sincronización</p>
                        <p className="mt-1">
                            No pudimos actualizar la información de esta cuenta.
                            Los datos mostrados podrían estar desactualizados.
                            Verifica tu conexión.
                        </p>
                    </div>
                )}

                {paymentStorageError && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
                    >
                        <p className="font-semibold">
                            No se puede consultar el almacenamiento de pagos
                        </p>
                        <p className="mt-1">
                            Por seguridad, los nuevos cobros están bloqueados.
                            Revisa el almacenamiento del navegador y vuelve
                            a cargar la cuenta. No intentes cobrar nuevamente
                            hasta confirmar el estado del pago.
                        </p>
                    </div>
                )}

                {/* Información de la cuenta */}
                <section
                    aria-labelledby="check-detail-title"
                    className="rounded-2xl border border-pos-border bg-pos-surface p-4 shadow-sm sm:p-6"
                >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
                                <ReceiptText size={24} aria-hidden="true" />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="check-detail-title"
                                        className="min-w-0 break-words text-xl font-bold leading-snug sm:text-2xl"
                                    >
                                        {check.name?.trim() ||
                                            `Cuenta #${check.id}`}
                                    </h2>

                                    <span
                                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                            check.status === "OPEN"
                                                ? "bg-green-50 text-green-700"
                                                : check.status === "CANCELLED"
                                                    ? "bg-red-50 text-red-700"
                                                    : "bg-gray-100 text-gray-600"
                                        }`}
                                    >
                                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                                        {check.status === "OPEN"
                                            ? "Abierta"
                                            : check.status === "CLOSED"
                                                ? "Cerrada"
                                                : "Cancelada"}
                                    </span>
                                </div>

                                <p className="mt-1 text-sm text-gray-600">
                                    #{check.id} · Creada {formatDate(check.createdAt)}
                                </p>

                                {check.note && (
                                    <p className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-pos-surface-muted px-3 py-2 text-sm text-gray-700">
                                        {check.note}
                                    </p>
                                )}

                                {check.status === "CANCELLED" &&
                                    check.cancelledAt &&
                                    check.cancellationReason && (
                                        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                                            <p className="text-sm font-semibold text-red-700">
                                                Cuenta cancelada
                                            </p>

                                            <p className="mt-1 break-words text-sm text-red-700">
                                                {check.cancellationReason}
                                            </p>

                                            <p className="mt-1 text-xs text-red-700">
                                                {formatDate(check.cancelledAt)}
                                            </p>
                                        </div>
                                    )}
                            </div>
                        </div>

                        {canCancelCheck && (
                            <button
                                type="button"
                                onClick={() => {
                                    clearError();
                                    setShowCancelCheckModal(true);
                                }}
                                disabled={saving}
                                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-pos-surface px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Cancelar cuenta
                            </button>
                        )}
                    </div>
                </section>

                {/* Resumen de la cuenta y acciones de cobro */}
                <section
                    aria-labelledby="check-summary-title"
                    className="rounded-2xl border border-pos-border bg-pos-surface p-4 shadow-sm sm:p-6"
                >
                    <h3 id="check-summary-title" className="mb-3 text-lg font-bold">
                        Resumen de la cuenta
                    </h3>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                        <div className="min-w-0 rounded-xl border border-pos-border bg-pos-surface-muted p-3 sm:p-4">
                            <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                                <WalletCards size={18} className="shrink-0 text-pos-accent" aria-hidden="true" />
                                Total
                            </div>
                            <p className="mt-2 break-words text-lg font-bold tabular-nums sm:text-2xl">
                                {formatCurrency(check.totalInCents)}
                            </p>
                        </div>

                        <div className="min-w-0 rounded-xl border border-pos-border bg-pos-surface-muted p-3 sm:p-4">
                            <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                                <CreditCard size={18} className="shrink-0 text-pos-accent" aria-hidden="true" />
                                Pagado
                            </div>
                            <p className="mt-2 break-words text-lg font-bold tabular-nums sm:text-2xl">
                                {formatCurrency(check.paidInCents)}
                            </p>
                        </div>

                        <div className="col-span-2 flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-pos-primary bg-pos-selected p-4 text-pos-accent sm:col-span-1 sm:block">
                            <div className="flex items-center gap-2 text-sm font-semibold">
                                <Banknote size={19} className="shrink-0" aria-hidden="true" />
                                Saldo restante
                            </div>
                            <p className="min-w-0 break-words text-2xl font-extrabold tabular-nums sm:mt-2 sm:text-3xl">
                                {formatCurrency(check.remainingInCents)}
                            </p>
                        </div>
                    </div>

                    {check.status === "OPEN" &&
                        check.remainingInCents > 0 &&
                        !hasPendingPaymentAttempt && (
                            <div className="mt-4 flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        clearError();
                                        setShowPaymentModal(true);
                                    }}
                                    disabled={saving || Boolean(syncError)}
                                    className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-pos-primary px-5 py-3 font-bold text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover focus-visible:ring-2 focus-visible:ring-pos-active-border focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600 sm:w-auto sm:min-w-48"
                                >
                                    <WalletCards size={20} aria-hidden="true" />
                                    Cobrar
                                </button>
                            </div>
                        )}

                    {hasPendingPaymentAttempt && !paymentStorageError && (
                        <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900 sm:p-4">
                            <p className="text-sm font-semibold">Pago pendiente de verificar</p>
                            <p className="mt-1 text-sm">Confirma el estado del pago antes de continuar.</p>
                            <div className="mt-3 flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        clearError();
                                        setShowPaymentModal(true);
                                    }}
                                    disabled={saving}
                                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-amber-400 bg-pos-surface px-4 py-3 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-600 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                >
                                    Verificar pago pendiente
                                </button>
                            </div>
                        </div>
                    )}
                </section>

                {/* Órdenes: OrderCard conserva sus props y callbacks originales */}
                <section
                    aria-labelledby="check-orders-title"
                    className="min-w-0 rounded-2xl border border-pos-border bg-pos-surface shadow-sm"
                >
                    <header className="flex flex-col gap-3 rounded-t-2xl border-b border-pos-border bg-pos-background px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent">
                                <ReceiptText size={21} aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <h3 id="check-orders-title" className="text-lg font-bold">Órdenes</h3>
                                <p className="text-sm text-gray-600">
                                    {check.orders.length} {check.orders.length === 1 ? "orden registrada" : "órdenes registradas"}
                                </p>
                            </div>
                        </div>

                        {check.status === "OPEN" && (
                            <button
                                type="button"
                                onClick={() => {
                                    clearError();
                                    setShowOrderModal(true);
                                }}
                                disabled={saving}
                                className="inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-pos-primary px-5 py-3 font-bold text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover focus-visible:ring-2 focus-visible:ring-pos-active-border focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600 sm:w-auto"
                            >
                                <Plus size={21} aria-hidden="true" />
                                Agregar productos
                            </button>
                        )}
                    </header>

                    {check.orders.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 px-4 py-10 text-center sm:py-14">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
                                <ReceiptText size={28} aria-hidden="true" />
                            </div>
                            <p className="font-semibold">Todavía no hay órdenes</p>
                            <p className="max-w-xs text-sm text-gray-600">
                                Los productos agregados a esta cuenta aparecerán aquí.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-pos-border">
                            {check.orders.map((order) => (
                                <OrderCard
                                    key={order.id}
                                    order={order}
                                    saving={saving}
                                    readOnly={
                                        check.status === "CANCELLED"
                                    }
                                    canCancel={
                                        check.status === "OPEN" &&
                                        check.paidInCents === 0
                                    }
                                    onStatusChange={async (...args) => {
                                        if (
                                            hasPendingPaymentAttempt ||
                                            paymentStorageError ||
                                            Boolean(syncError)
                                        ) {
                                            return false;
                                        }

                                        return changeOrderStatus(...args);
                                    }}
                                    onCancel={(orderId) => {
                                        clearError();

                                        setCancellingOrderId(
                                            orderId,
                                        );
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </section>

                <div className="min-w-0">
                    <PaymentsHistory
                        payments={check.payments}
                    />
                </div>
            </div>

            {showOrderModal &&
                check.status === "OPEN" && (
                    <CreateOrderModal
                        saving={saving}
                        error={error}
                        onClose={() => {
                            clearError();
                            setShowOrderModal(false);
                        }}
                        onCreate={
                            handleCreateOrder
                        }
                    />
                )}
            {cancellingOrderId !== null && (
                <CancelOrderModal
                    orderId={
                        cancellingOrderId
                    }
                    saving={saving}
                    error={error}
                    onClose={() => {
                        clearError();

                        setCancellingOrderId(
                            null,
                        );
                    }}
                    onCancel={async (...args) => {
                        if (
                            hasPendingPaymentAttempt ||
                            paymentStorageError ||
                            Boolean(syncError)
                        ) {
                            return false;
                        }

                        return cancelExistingOrder(...args);
                    }}
                />
            )}
            {showPaymentModal && (
                <PaymentModal
                    paymentStorageKey={`payment-attempt:${check.companyId}:${check.id}`}
                    onPaymentAttemptCleared={() => {
                        setHasPendingPaymentAttempt(false);
                    }}
                    remainingInCents={
                        check.remainingInCents
                    }
                    saving={saving}
                    error={error}
                    onClose={() => {
                        clearError();
                        setShowPaymentModal(false);
                    }}
                    onPay={addPayment}
                    onVerifyPayment={handleVerifyPayment}
                />
            )}
            {showCancelCheckModal &&
                canCancelCheck && (
                    <CancelCheckModal
                        checkId={check.id}
                        saving={saving}
                        error={error}
                        onClose={() => {
                            clearError();
                            setShowCancelCheckModal(
                                false,
                            );
                        }}
                        onCancel={async (...args) => {
                            if (
                                hasPendingPaymentAttempt ||
                                paymentStorageError ||
                                Boolean(syncError)
                            ) {
                                return false;
                            }

                            return cancelCurrentCheck(...args);
                        }}
                    />
                )}

        </>
    );

}