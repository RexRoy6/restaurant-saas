"use client";

import {
    ChevronRight,
    LoaderCircle,
    Plus,
    ReceiptText,
} from "lucide-react";

import { useChecks } from "../hooks/useChecks";
import { useState } from "react";

import CreateCheckModal from "./CreateCheckModal";
import Link from "next/link";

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

export default function ChecksManager() {
    const {
        checks,
        loading,
        saving,
        error,
        addCheck,
    } = useChecks();

    const [showCreateModal, setShowCreateModal] =
        useState(false);

    const openChecks = checks.filter(
        (check) => check.status === "OPEN",
    );

    if (loading) {
        return (
            <div role="status" className="flex flex-col items-center gap-3 rounded-2xl border border-pos-border bg-pos-surface p-8 text-center shadow-sm">
                <LoaderCircle size={28} className="animate-spin text-pos-accent" aria-hidden="true" />
                <p className="text-sm text-gray-600">
                    Cargando cuentas...
                </p>
            </div>
        );
    }

    if (error && checks.length === 0) {
        return (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
            </div>
        );
    }

    const handleCreateCheck = async (
        input: Parameters<typeof addCheck>[0],
    ) => {
        try {
            await addCheck(input);
            return true;
        } catch {
            return false;
        }
    };

    return (
        <>
            <section
                aria-labelledby="open-checks-title"
                className="min-w-0 rounded-2xl border border-pos-border bg-pos-surface text-pos-foreground shadow-sm"
            >
                <header className="flex flex-col gap-3 rounded-t-2xl border-b border-pos-border bg-pos-background px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent">
                            <ReceiptText size={21} aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <h2 id="open-checks-title" className="text-lg font-bold leading-snug">
                                Cuentas abiertas
                            </h2>
                            <p className="mt-1 text-sm text-gray-600">
                                {openChecks.length}{" "}
                                {openChecks.length === 1
                                    ? "cuenta activa"
                                    : "cuentas activas"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowCreateModal(true)}
                        className="flex min-h-[52px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-pos-primary px-5 py-3 font-bold text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover focus-visible:ring-2 focus-visible:ring-pos-active-border focus-visible:ring-offset-2 sm:w-auto"
                    >
                        <Plus size={21} aria-hidden="true" />
                        Nueva cuenta
                    </button>
                </header>

                {openChecks.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center sm:py-16">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
                            <ReceiptText size={28} aria-hidden="true" />
                        </div>
                        <p className="font-semibold">
                            No hay cuentas abiertas
                        </p>
                        <p className="max-w-xs text-sm text-gray-600">
                            Las nuevas cuentas aparecerán aquí.
                        </p>
                    </div>
                ) : (
                    <ul className="grid gap-3 p-3 sm:p-5 md:grid-cols-2 xl:grid-cols-3">
                        {openChecks.map((check) => (
                            <li key={check.id} className="min-w-0">
                                <Link
                                    href={`/company/orders/${check.id}`}
                                    className="group flex h-full min-h-[112px] min-w-0 flex-col gap-3 rounded-2xl border border-pos-border bg-pos-surface-muted p-4 text-left transition-colors hover:border-pos-active-border hover:bg-pos-selected focus-visible:ring-2 focus-visible:ring-pos-active-border focus-visible:ring-offset-2 active:border-pos-active-border active:bg-pos-selected"
                                >
                                    <div className="flex min-w-0 items-start gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent">
                                            <ReceiptText size={21} aria-hidden="true" />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h3 className="break-words text-base font-bold leading-snug text-pos-foreground">
                                                {check.name?.trim() ||
                                                    `Cuenta #${check.id}`}
                                            </h3>
                                            {check.name?.trim() && (
                                                <p className="mt-1 text-xs font-medium text-gray-600">
                                                    Cuenta #{check.id}
                                                </p>
                                            )}
                                        </div>

                                        <ChevronRight
                                            size={20}
                                            className="mt-2 shrink-0 text-pos-accent"
                                            aria-hidden="true"
                                        />
                                    </div>

                                    {check.note && (
                                        <p className="whitespace-pre-wrap break-words rounded-lg bg-pos-surface px-3 py-2 text-sm text-gray-700">
                                            {check.note}
                                        </p>
                                    )}

                                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-pos-border pt-3">
                                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                                            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                                            Abierta
                                        </span>

                                        <p className="text-xs text-gray-600">
                                            Creada {formatDate(check.createdAt)}
                                        </p>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {showCreateModal && (
                <CreateCheckModal
                    saving={saving}
                    error={error}
                    onClose={() => setShowCreateModal(false)}
                    onCreate={handleCreateCheck}
                />
            )}
        </>
    );
}