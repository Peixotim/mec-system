import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientOrderView } from "@/features/orders";
import { requireCustomer } from "@/shared/auth/guards";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";
import { ownedOrder } from "../../ownedOrder";

export const metadata: Metadata = { title: "Serviço" };

export default async function CustomerOrderPage({ params }: PageProps<"/cliente/ordens/[id]">) {
  const { id } = await params;
  const order = await ownedOrder(await requireCustomer(), id);
  if (!order) notFound();
  const car = `${order.vehicle.brand} ${order.vehicle.model}`;

  return (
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
