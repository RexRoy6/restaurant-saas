"use client";

import { useState } from "react";
import { LoaderCircle, Plus, ReceiptText, X } from "lucide-react";

import type {
    CreateCheckInput,
} from "../types/order";

type CreateCheckModalProps = {
    saving: boolean;
    error: string | null;
    onClose: () => void;
    onCreate: (
        input: CreateCheckInput,
    ) => Promise<boolean>;
};

type CheckFormState = {
    name: string;
    note: string;
};

const emptyForm: CheckFormState = {
    name: "",
    note: "",
};

export default function CreateCheckModal({
    saving,
    error,
    onClose,
    onCreate,
}: CreateCheckModalProps) {
    const [form, setForm] =
        useState<CheckFormState>(emptyForm);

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

        const name = form.name.trim();
        const note = form.note.trim();

        if (name.length > 255) {
            setFormError(
                "El nombre no puede superar los 255 caracteres.",
            );
            return;
        }

        if (note.length > 500) {
            setFormError(
                "La nota no puede superar los 500 caracteres.",
            );
            return;
        }

        const input: CreateCheckInput = {};

        if (name) {
            input.name = name;
        }

        if (note) {
            input.note = note;
        }

        const success =
            await onCreate(input);

        if (success) {
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 sm:p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-check-title"
                className="flex h-dvh w-full flex-col overflow-hidden bg-pos-background text-pos-foreground sm:h-auto sm:max-h-[92dvh] sm:max-w-lg sm:rounded-3xl sm:shadow-2xl"
            >
                <header className="flex shrink-0 items-center gap-3 border-b border-pos-border bg-pos-surface px-4 py-4 sm:px-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pos-selected text-pos-accent">
                        <ReceiptText size={24} aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h3 id="create-check-title" className="text-xl font-bold">
                            Nueva cuenta
                        </h3>
                        <p className="mt-1 text-sm text-gray-600">
                            Crea una cuenta para comenzar a tomar órdenes.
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
                        <section className="rounded-2xl border border-pos-border bg-pos-surface p-4">
                            <div className="mb-3 flex items-center justify-between gap-2">
                                <label htmlFor="create-check-name" className="text-sm font-bold">
                                    Nombre
                                </label>
                                <span className="text-xs text-gray-600">Opcional</span>
                            </div>

                            <input
                                id="create-check-name"
                                type="text"
                                maxLength={255}
                                value={form.name}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        name: event.target.value,
                                    })
                                }
                                disabled={saving}
                                aria-describedby="create-check-name-help"
                                className="min-h-[52px] w-full rounded-xl border border-pos-border bg-pos-surface-muted px-3 py-3 text-base text-pos-foreground transition-colors placeholder:text-gray-500 focus:border-pos-active-border focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:bg-gray-100 disabled:text-gray-600"
                                placeholder="Ej. Mesa 4"
                            />

                            <div className="mt-2 flex flex-wrap items-start justify-between gap-2 text-xs text-gray-600">
                                <p id="create-check-name-help" className="min-w-0 flex-1">
                                    Puedes usar una mesa, nombre del cliente o referencia.
                                </p>
                                <span className="shrink-0 tabular-nums">{form.name.length}/255</span>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-pos-border bg-pos-surface p-4">
                            <div className="mb-3 flex items-center justify-between gap-2">
                                <label htmlFor="create-check-note" className="text-sm font-bold">
                                    Nota
                                </label>
                                <span className="text-xs text-gray-600">Opcional</span>
                            </div>

                            <textarea
                                id="create-check-note"
                                maxLength={500}
                                rows={3}
                                value={form.note}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        note: event.target.value,
                                    })
                                }
                                disabled={saving}
                                className="w-full resize-y rounded-xl border border-pos-border bg-pos-surface-muted px-3 py-3 text-base leading-relaxed text-pos-foreground transition-colors placeholder:text-gray-500 focus:border-pos-active-border focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:bg-gray-100 disabled:text-gray-600"
                                placeholder="Ej. Terraza, dos personas..."
                            />
                            <p className="mt-2 text-right text-xs tabular-nums text-gray-600">
                                {form.note.length}/500
                            </p>
                        </section>
                    </div>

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
                            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-pos-primary px-4 py-3 font-bold text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600"
                        >
                            {saving ? (
                                <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
                            ) : (
                                <Plus size={21} aria-hidden="true" />
                            )}
                            {saving ? "Creando..." : "Crear cuenta"}
                        </button>

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={saving}
                            className="flex min-h-11 w-full items-center justify-center rounded-xl border border-pos-border bg-pos-surface px-4 py-2.5 text-sm font-semibold text-pos-accent transition-colors hover:bg-pos-selected focus-visible:ring-2 focus-visible:ring-pos-active-border disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancelar
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    );
}