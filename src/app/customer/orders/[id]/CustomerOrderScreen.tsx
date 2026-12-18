"use client";

import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { useCustomer, useMe } from "@/shared/auth/session";
import type { InspectionAnswer } from "@/shared/data/inspectionModel";
import { progressOf } from "@/shared/data/inspections";
import type { ClientOrder } from "@/shared/data/model";
import { redirect } from "next/navigation";
import { ConfirmForm, InspectionLink } from "@/features/inspection";
import { ClientOrderView } from "@/features/orders";
import { ClientQuote, QuoteIntro } from "@/features/quotes";
import { ClientInspectionPage } from "@/app/ClientInspectionPage";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";
import { NarrowSkeleton } from "@/shared/ui/Skeletons";

export function CustomerOrderScreen({ id, view }: { id: string; view: "order" | "quote" | "inspection" }) {
  const me = useMe();
  const customer = useCustomer();
  const path = customer ? `/me/orders/${encodeURIComponent(id)}` : null;
  const found = useResource<ClientOrder>(path);
  const answer = useResource<InspectionAnswer>(path && `${path}/inspection`);
  if (customer === null) redirect("/customer/login");
  const waiting = pending(<NarrowSkeleton />, me, found, answer);
  if (waiting) return waiting;
  const order = found.data!;
  const car = `${order.vehicle.brand} ${order.vehicle.model}`;
  const { inspection } = answer.data!;
  const delivered = !!inspection?.delivery?.deliveredAt;
  if (view === "inspection") {
    return (
      <ClientInspectionPage back={`/customer/orders/${id}`} car={car} order={order} inspection={inspection}>
        {inspection && !inspection.acceptance && !delivered && <ConfirmForm access={{ orderId: id }} revision={inspection.revision} />}
      </ClientInspectionPage>
    );
  }

  return view === "quote" ? (
    <NarrowPage back={{ href: `/customer/orders/${id}`, label: "Serviço" }} kicker={`OS ${formatOrderNumber(order.number)}`} title="Orçamento" description={<QuoteIntro order={order} />}>
      <ClientQuote order={order} access={{ orderId: id }} />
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
          progress={progressOf(inspection)}
          finished={order.status === "finished"}
        />
      )}
      <ClientOrderView order={order} quoteHref={`/customer/orders/${id}/quote`} />
    </NarrowPage>
  );
}
