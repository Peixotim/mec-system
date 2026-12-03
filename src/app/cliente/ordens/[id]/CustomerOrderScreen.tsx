"use client";

import { notFound, redirect } from "next/navigation";
import { ClientOrderView } from "@/features/orders";
import { ClientQuote } from "@/features/quotes";
import { useCustomerId } from "@/shared/auth/customerSession";
import { ownedClientOrder } from "@/shared/data/clientView";
import { useDatabase } from "@/shared/data/store";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";
import { NarrowSkeleton } from "@/shared/ui/Skeletons";

export function CustomerOrderScreen({ id, view }: { id: string; view: "order" | "quote" }) {
  const database = useDatabase();
  const customerId = useCustomerId();
  if (!database || customerId === undefined) return <NarrowSkeleton />;
  if (!customerId) redirect("/cliente/entrar");
  const order = ownedClientOrder(database, customerId, id);
  if (!order) notFound();
  const car = `${order.vehicle.brand} ${order.vehicle.model}`;

  return view === "quote" ? (
    <NarrowPage back={{ href: `/cliente/ordens/${id}`, label: "Serviço" }} kicker={car} title="Orçamento" description={<PlateTag plate={order.vehicle.plate} />}>
      <ClientQuote order={order} />
    </NarrowPage>
  ) : (
    <NarrowPage
      back={{ href: "/cliente", label: "Meus carros" }}
      kicker={`Ordem de serviço ${formatOrderNumber(order.number)}`}
      title={order.status === "finished" ? `Seu ${car} está pronto` : car}
      description={<PlateTag plate={order.vehicle.plate} />}
    >
      <ClientOrderView order={order} quoteHref={`/cliente/ordens/${id}/orcamento`} />
    </NarrowPage>
  );
}
