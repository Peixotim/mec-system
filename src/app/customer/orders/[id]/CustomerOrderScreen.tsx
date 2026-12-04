"use client";

import { notFound, redirect } from "next/navigation";
import { ConfirmForm, InspectionLink } from "@/features/inspection";
import { ClientOrderView } from "@/features/orders";
import { ClientQuote } from "@/features/quotes";
import { useCustomerId } from "@/shared/auth/customerSession";
import { ownedClientOrder } from "@/shared/data/clientView";
import { useDatabase } from "@/shared/data/store";
import { ClientInspectionPage } from "@/app/ClientInspectionPage";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";
import { NarrowSkeleton } from "@/shared/ui/Skeletons";

export function CustomerOrderScreen({ id, view }: { id: string; view: "order" | "quote" | "inspection" }) {
  const database = useDatabase();
  const customerId = useCustomerId();
  if (!database || customerId === undefined) return <NarrowSkeleton />;
  if (!customerId) redirect("/customer/login");
  const order = ownedClientOrder(database, customerId, id);
  if (!order) notFound();
  const car = `${order.vehicle.brand} ${order.vehicle.model}`;

  const { inspection } = order;
  if (view === "inspection") {
    return (
      <ClientInspectionPage back={`/customer/orders/${id}`} car={car} order={order}>
        {inspection && !inspection.acceptance && !inspection.deliveredAt && <ConfirmForm access={{ orderId: id }} revision={inspection.revision} />}
      </ClientInspectionPage>
    );
  }

  return view === "quote" ? (
    <NarrowPage back={{ href: `/customer/orders/${id}`, label: "Serviço" }} kicker={car} title="Orçamento" description={<PlateTag plate={order.vehicle.plate} />}>
      <ClientQuote order={order} />
    </NarrowPage>
  ) : (
    <NarrowPage
      back={{ href: "/customer", label: "Meus carros" }}
      kicker={`Ordem de serviço ${formatOrderNumber(order.number)}`}
      title={order.status === "finished" ? `Seu ${car} está pronto` : car}
      description={<PlateTag plate={order.vehicle.plate} />}
    >
      {inspection && (
        <InspectionLink
          href={`/customer/orders/${id}/inspection`}
          progress={{ acceptance: inspection.acceptance, delivered: !!inspection.deliveredAt }}
          finished={order.status === "finished"}
        />
      )}
      <ClientOrderView order={order} quoteHref={`/customer/orders/${id}/quote`} />
    </NarrowPage>
  );
}
