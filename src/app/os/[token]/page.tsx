import type { Metadata } from "next";
import { ClientOrderView } from "@/features/orders";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { loadClientOrder } from "./loadClientOrder";

export const metadata: Metadata = { title: "Seu serviço" };

export default async function PublicOrderPage({ params }: PageProps<"/os/[token]">) {
  const { token } = await params;
  const order = await loadClientOrder(token);
  const car = `${order.vehicle.brand} ${order.vehicle.model}`;

  return (
    <NarrowPage title={order.status === "finished" ? `Seu ${car} está pronto` : car}>
      <ClientOrderView order={order} quoteHref={`/os/${token}/orcamento`} />
    </NarrowPage>
  );
}
