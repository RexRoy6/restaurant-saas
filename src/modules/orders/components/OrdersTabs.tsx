"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleCheckBig, ReceiptText } from "lucide-react";

const tabs = [
  {
    label: "Cuentas abiertas",
    href: "/company/orders",
    icon: ReceiptText,
  },
  {
    label: "Pagadas pendientes",
    href: "/company/orders/paid-pending",
    icon: CircleCheckBig,
  },
];

export default function OrdersTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Órdenes"
      className="grid min-w-0 grid-cols-2 gap-1.5 rounded-2xl border border-pos-border bg-pos-surface p-1.5 shadow-sm sm:w-fit sm:gap-2 sm:p-2"
    >
      {tabs.map((tab) => {
        const isActive = pathname === tab.href;
        const Icon = tab.icon;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={[
              "flex min-h-[52px] min-w-0 items-center justify-center gap-2 rounded-xl border px-2 py-3 text-center text-sm font-semibold leading-tight transition-colors focus-visible:ring-2 focus-visible:ring-pos-active-border focus-visible:ring-offset-2 sm:min-w-48 sm:px-4",
              isActive
                ? "border-pos-active-border bg-pos-primary text-pos-primary-foreground"
                : "border-transparent text-gray-600 hover:bg-pos-selected hover:text-pos-accent",
            ].join(" ")}
          >
            <Icon size={19} className="shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}