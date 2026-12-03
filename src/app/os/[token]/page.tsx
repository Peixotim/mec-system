import type { Metadata } from "next";
import { ClientOrderView } from "@/features/orders";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";
import { loadClientOrder } from "./loadClientOrder";

export const metadata: Metadata = { title: "Seu serviço" };

export default async function PublicOrderPage({ params }: PageProps<"/os/[token]">) {
  const { token } = await params;
  const order = await loadClientOrder(token);
  const car = `${order.vehicle.brand} ${order.vehicle.model}`;

  return (
    <NarrowPage
      kicker={`Ordem de serviço ${formatOrderNumber(order.number)}`}
      title={order.status === "finished" ? `Seu ${car} está pronto` : car}
      description={<PlateTag plate={order.vehicle.plate} />}
    >
      <ClientOrderView order={order} quoteHref={`/os/${token}/orcamento`} />
    </NarrowPage>
  );
}
