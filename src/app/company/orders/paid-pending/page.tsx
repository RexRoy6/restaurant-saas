import { CircleCheckBig } from "lucide-react";

import PageHeader from "@/app/components/PageHeader";
import OrdersTabs from "@/modules/orders/components/OrdersTabs";
import PaidPendingChecksManager from "@/modules/orders/components/PaidPendingChecksManager";

export default function PaidPendingOrdersPage() {
  return (
    <div className="relative min-w-0">
      <PageHeader
        title="Órdenes"
        icon={CircleCheckBig}
        variant="pos"
      />

      <div className="space-y-4 sm:space-y-6">
        <OrdersTabs />
        <PaidPendingChecksManager />
      </div>
    </div>
  );
}