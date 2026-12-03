import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientQuote } from "@/features/quotes";
import { requireCustomer } from "@/shared/auth/guards";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";
import { ownedOrder } from "../../../ownedOrder";

export const metadata: Metadata = { title: "Orçamento" };

export default async function CustomerQuotePage({ params }: PageProps<"/cliente/ordens/[id]/orcamento">) {
  const { id } = await params;
  const order = await ownedOrder(await requireCustomer(), id);
  if (!order) notFound();

  return (
    <NarrowPage
      back={{ href: `/cliente/ordens/${id}`, label: "Serviço" }}
      kicker={`${order.vehicle.brand} ${order.vehicle.model}`}
      title="Orçamento"
      description={<PlateTag plate={order.vehicle.plate} />}
    >
      <ClientQuote order={order} />
    </NarrowPage>
  );
}
