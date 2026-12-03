import type { Metadata } from "next";
import { ClientQuote } from "@/features/quotes";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";
import { loadClientOrder } from "../loadClientOrder";

export const metadata: Metadata = { title: "Orçamento" };

export default async function PublicQuotePage({ params }: PageProps<"/os/[token]/orcamento">) {
  const { token } = await params;
  const order = await loadClientOrder(token);

  return (
    <NarrowPage
      back={{ href: `/os/${token}`, label: "Serviço" }}
      kicker={`${order.vehicle.brand} ${order.vehicle.model}`}
      title="Orçamento"
      description={<PlateTag plate={order.vehicle.plate} />}
    >
      <ClientQuote order={order} />
    </NarrowPage>
  );
}
