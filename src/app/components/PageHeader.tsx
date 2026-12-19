import React from "react";

type Props = {
  title: React.ReactNode;
  icon?: React.ElementType;
  buttonLabel?: string;
  onClick?: () => void;
  action?: React.ReactNode;
  badge?: React.ReactNode;
  variant?: "default" | "pos";
};

export default function PageHeader({
  title,
  icon: Icon,
  buttonLabel,
  onClick,
  action,
  badge,
  variant = "default",
}: Props) {
  const isPos = variant === "pos";

  return (
    <header
      className={
        isPos
          ? "mb-4 flex flex-col justify-between gap-4 rounded-2xl border border-pos-border bg-pos-surface p-4 shadow-sm sm:mb-6 sm:flex-row sm:items-center sm:p-5"
          : "mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      }
    >
      {/* Título, icono y badge */}
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        {isPos && Icon && (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-pos-selected text-pos-accent">
            <Icon size={24} aria-hidden="true" />
          </div>
        )}

        <h1
          className={
            isPos
              ? "min-w-0 break-words text-xl font-bold tracking-tight text-pos-foreground sm:text-2xl"
              : "m-0 flex items-center gap-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
          }
        >
          {!isPos && Icon && (
            <Icon
              size={28}
              className="hidden shrink-0 text-gray-400 sm:block"
              aria-hidden="true"
            />
          )}

          {title}
        </h1>

        {badge && (
          <div className="flex items-center">
            {badge}
          </div>
        )}
      </div>

      {/* Acciones */}
      {(action || (buttonLabel && onClick)) && (
        <div className="w-full shrink-0 sm:w-auto">
          {action ? (
            action
          ) : (
            buttonLabel &&
            onClick && (
              <button
                type="button"
                onClick={onClick}
                className={
                  isPos
                    ? "flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-pos-primary px-5 py-3 font-semibold text-pos-primary-foreground transition-colors hover:bg-pos-primary-hover focus-visible:ring-2 focus-visible:ring-pos-active-border sm:w-auto"
                    : "flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white shadow-sm transition-all hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 sm:w-auto"
                }
              >
                {buttonLabel}
              </button>
            )
          )}
        </div>
      )}
    </header>
  );
}