import { FileText } from "lucide-react";

import PageHeader from "@/app/components/PageHeader";
import ChecksManager from "@/modules/orders/components/ChecksManager";
import OrdersTabs from "@/modules/orders/components/OrdersTabs";

export default function OrdersPage() {
  return (
    <div className="relative min-w-0">
      <PageHeader
        title="Órdenes"
        icon={FileText}
        variant="pos"
      />

      <div className="space-y-4 sm:space-y-6">
        <OrdersTabs />
        <ChecksManager />
      </div>
    </div>
  );
}