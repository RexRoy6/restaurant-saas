import { FileText } from "lucide-react";
import { notFound } from "next/navigation";

import PageHeader from "@/app/components/PageHeader";
import CheckDetail from "@/modules/orders/components/CheckDetail";

type OrdersCheckPageProps = {
  params: Promise<{
    checkId: string;
  }>;
};

export default async function OrdersCheckPage({
  params,
}: OrdersCheckPageProps) {
  const { checkId } = await params;

  const parsedCheckId = Number(checkId);

  if (
    !Number.isSafeInteger(parsedCheckId) ||
    parsedCheckId <= 0
  ) {
    notFound();
  }

  return (
    <div className="relative min-w-0">
      <PageHeader
        title="Detalle de cuenta"
        icon={FileText}
        variant="pos"
      />

      <CheckDetail
        key={parsedCheckId}
        checkId={parsedCheckId}
      />
    </div>
  );
}