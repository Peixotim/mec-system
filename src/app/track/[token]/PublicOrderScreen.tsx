"use client";

import { notFound } from "next/navigation";
import { ClientOrderView } from "@/features/orders";
import { ClientQuote } from "@/features/quotes";
import { clientOrderByToken } from "@/shared/data/clientView";
import { useDatabase } from "@/shared/data/store";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";
import { NarrowSkeleton } from "@/shared/ui/Skeletons";

export function PublicOrderScreen({ token, view }: { token: string; view: "order" | "quote" }) {
  const database = useDatabase();
  if (!database) return <NarrowSkeleton />;
  const order = clientOrderByToken(database, token);
  if (!order) notFound();
  const car = `${order.vehicle.brand} ${order.vehicle.model}`;

  return view === "quote" ? (
    <NarrowPage back={{ href: `/track/${token}`, label: "Serviço" }} kicker={car} title="Orçamento" description={<PlateTag plate={order.vehicle.plate} />}>
      <ClientQuote order={order} />
    </NarrowPage>
  ) : (
    <NarrowPage
      kicker={`Ordem de serviço ${formatOrderNumber(order.number)}`}
      title={order.status === "finished" ? `Seu ${car} está pronto` : car}
      description={<PlateTag plate={order.vehicle.plate} />}
    >
      <ClientOrderView order={order} quoteHref={`/track/${token}/quote`} />
    </NarrowPage>
  );
}
