import {
    Ban,
    CheckCircle2,
    ChefHat,
    Clock3,
    PackageCheck,
    ReceiptText,
} from "lucide-react";

import type {
    Order,
    OrderStatus,
    UpdateOrderStatusInput,
} from "../types/order";

type OrderCardProps = {
    order: Order;
    saving: boolean;
    readOnly: boolean;
    canCancel: boolean;

    onStatusChange: (
        orderId: number,
        input: UpdateOrderStatusInput,
    ) => Promise<boolean>;

    onCancel: (
        orderId: number,
    ) => void;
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

function getStatusLabel(
    status: OrderStatus,
) {
    switch (status) {
        case "PENDING":
            return "Pendiente";

        case "PREPARING":
            return "Preparando";

        case "READY":
            return "Lista";

        case "DELIVERED":
            return "Entregada";

        case "CANCELLED":
            return "Cancelada";
    }
}

function getStatusClasses(
    status: OrderStatus,
) {
    switch (status) {
        case "PENDING":
            return "bg-amber-50 text-amber-700";

        case "PREPARING":
            return "bg-blue-50 text-blue-700";

        case "READY":
            return "bg-purple-50 text-purple-700";

        case "DELIVERED":
            return "bg-green-50 text-green-700";

        case "CANCELLED":
            return "bg-gray-100 text-gray-600";
    }
}

function StatusIcon({
    status,
}: {
    status: OrderStatus;
}) {
    switch (status) {
        case "PENDING":
            return <Clock3 size={15} />;

        case "PREPARING":
            return <ChefHat size={15} />;

        case "READY":
            return <PackageCheck size={15} />;

        case "DELIVERED":
            return <CheckCircle2 size={15} />;

        case "CANCELLED":
            return <Ban size={15} />;
    }
}
function getNextStatus(
    status: OrderStatus,
):
    | "PREPARING"
    | "READY"
    | "DELIVERED"
    | null {
    switch (status) {
        case "PENDING":
            return "PREPARING";

        case "PREPARING":
            return "READY";

        case "READY":
            return "DELIVERED";

        case "DELIVERED":
        case "CANCELLED":
            return null;
    }
}
function getNextStatusLabel(
    status: OrderStatus,
) {
    switch (status) {
        case "PENDING":
            return "Comenzar preparación";

        case "PREPARING":
            return "Marcar como lista";

        case "READY":
            return "Marcar como entregada";

        case "DELIVERED":
        case "CANCELLED":
            return null;
    }
}


export default function OrderCard({
    order,
    saving,
    readOnly,
    canCancel,
    onStatusChange,
    onCancel,
}: OrderCardProps) {
    const cancelled =
        order.status === "CANCELLED";
    const nextStatus =
        getNextStatus(order.status);

    const nextStatusLabel =
        getNextStatusLabel(order.status);

    const hasCancellableStatus =
        order.status === "PENDING" ||
        order.status === "PREPARING" ||
        order.status === "READY";
    const showCancelAction =
        canCancel &&
        hasCancellableStatus;

    return (
        <article
            className={
                cancelled
                    ? "min-w-0 bg-gray-50/70 px-3 py-4 sm:px-5 sm:py-5"
                    : "min-w-0 bg-pos-surface px-3 py-4 sm:px-5 sm:py-5"
            }
        >
            {/* Identificación y estado de la orden */}
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-[1_1_10rem] items-start gap-3">
                    <div
                        className={
                            cancelled
                                ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600"
                                : "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent"
                        }
                    >
                        <ReceiptText size={22} aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h4
                            className={
                                cancelled
                                    ? "break-words text-base font-bold text-gray-600"
                                    : "break-words text-base font-bold text-pos-foreground"
                            }
                        >
                            Orden #{order.id}
                        </h4>

                        <p className="mt-1 text-xs text-gray-600">
                            {formatDate(order.createdAt)}
                            {" · "}
                            {order.items.length}{" "}
                            {order.items.length === 1
                                ? "partida"
                                : "partidas"}
                        </p>
                    </div>
                </div>

                <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${getStatusClasses(order.status)}`}
                >
                    <StatusIcon status={order.status} />
                    {getStatusLabel(order.status)}
                </span>
            </header>

            {/* Productos y modificadores de la orden */}
            <ul className="mt-4 divide-y divide-pos-border rounded-2xl border border-pos-border bg-pos-surface">
                {order.items.map((item) => (
                    <li key={item.id} className="p-3 sm:p-4">
                        <div className="flex items-start gap-3">
                            <div
                                className={
                                    cancelled
                                        ? "flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 px-2 text-sm font-bold tabular-nums text-gray-600"
                                        : "flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-lg bg-pos-selected px-2 text-sm font-bold tabular-nums text-pos-accent"
                                }
                            >
                                {item.quantity}×
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                                    <p
                                        className={
                                            cancelled
                                                ? "min-w-0 flex-[1_1_8rem] break-words text-sm font-semibold text-gray-600"
                                                : "min-w-0 flex-[1_1_8rem] break-words text-base font-semibold leading-snug text-pos-foreground"
                                        }
                                    >
                                        {item.productName}
                                    </p>

                                    <span
                                        className={
                                            cancelled
                                                ? "max-w-full break-words text-sm font-semibold tabular-nums text-gray-600"
                                                : "max-w-full break-words text-base font-bold tabular-nums text-pos-accent"
                                        }
                                    >
                                        {formatCurrency(item.subtotalInCents)}
                                    </span>
                                </div>

                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-600">
                                    <span className="break-words">{item.categoryName}</span>
                                    <span>
                                        {formatCurrency(item.unitPriceInCents)} c/u
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Se conserva el desglose histórico de modificadores */}
                        {item.modifiers.length > 0 && (
                            <div
                                className={
                                    cancelled
                                        ? "mt-3 space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-3"
                                        : "mt-3 space-y-2 rounded-xl border border-pos-border bg-pos-surface-muted p-3"
                                }
                            >
                                {item.modifiers.map((modifier) => (
                                    <div
                                        key={modifier.id}
                                        className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1"
                                    >
                                        <div className="flex min-w-0 flex-[1_1_8rem] items-start gap-2">
                                            <CheckCircle2
                                                size={15}
                                                aria-hidden="true"
                                                className={
                                                    cancelled
                                                        ? "mt-0.5 shrink-0 text-gray-500"
                                                        : "mt-0.5 shrink-0 text-pos-accent"
                                                }
                                            />
                                            <p className="min-w-0 break-words text-sm text-gray-700">
                                                <span className="font-medium">
                                                    {modifier.groupName}:
                                                </span>{" "}
                                                {modifier.optionName}
                                            </p>
                                        </div>

                                        {modifier.priceInCents > 0 && (
                                            <span
                                                className={
                                                    cancelled
                                                        ? "max-w-full break-words text-xs font-semibold tabular-nums text-gray-600"
                                                        : "max-w-full break-words text-xs font-semibold tabular-nums text-pos-accent"
                                                }
                                            >
                                                +{formatCurrency(modifier.priceInCents)}
                                            </span>
                                        )}
                                    </div>
                                ))}

                                {item.unitPriceInCents !==
                                    item.baseUnitPriceInCents && (
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-pos-border pt-2 text-xs text-gray-600">
                                        <span>Precio base</span>
                                        <span className="font-medium tabular-nums">
                                            {formatCurrency(item.baseUnitPriceInCents)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}
                    </li>
                ))}
            </ul>

            {/* Total de la orden */}
            <div
                className={
                    cancelled
                        ? "mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-100 px-4 py-3"
                        : "mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-pos-background px-4 py-3"
                }
            >
                <span className="text-sm font-semibold text-gray-700">
                    Total de la orden
                </span>
                <p
                    className={
                        cancelled
                            ? "min-w-0 break-words text-xl font-bold tabular-nums text-gray-600 line-through"
                            : "min-w-0 break-words text-xl font-bold tabular-nums text-pos-accent sm:text-2xl"
                    }
                >
                    {formatCurrency(order.totalInCents)}
                </p>
            </div>

            {cancelled && (
                <div className="mt-3 flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                    <Ban size={20} className="mt-0.5 shrink-0 text-gray-600" aria-hidden="true" />

                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-700">
                            Orden cancelada
                        </p>

                        {order.cancellationReason && (
                            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-600">
                                {order.cancellationReason}
                            </p>
                        )}

                        {order.cancelledAt && (
                            <p className="mt-1 text-xs text-gray-600">
                                {formatDate(order.cancelledAt)}
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Las condiciones y los callbacks originales se conservan */}
            {!readOnly &&
                (showCancelAction ||
                    (nextStatus &&
                        nextStatusLabel)) && (
                    <footer className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end sm:gap-3">
                        {nextStatus &&
                            nextStatusLabel && (
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() =>
                                        void onStatusChange(
                                            order.id,
                                            {
                                                status: nextStatus,
                                            },
                                        )
                                    }
                                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pos-primary px-4 py-3 text-sm font-semibold text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover focus-visible:ring-2 focus-visible:ring-pos-active-border focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                >
                                    <StatusIcon status={nextStatus} />
                                    {saving
                                        ? "Actualizando..."
                                        : nextStatusLabel}
                                </button>
                            )}

                        {showCancelAction && (
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() =>
                                    onCancel(order.id)
                                }
                                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-pos-surface px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                            >
                                <Ban size={17} aria-hidden="true" />
                                Cancelar orden
                            </button>
                        )}
                    </footer>
                )}
        </article>
    );
}