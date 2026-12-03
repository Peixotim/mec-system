import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientOrderView } from "@/features/orders";
import { requireCustomer } from "@/shared/auth/guards";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { ownedOrder } from "../../ownedOrder";

export const metadata: Metadata = { title: "Serviço" };

export default async function CustomerOrderPage({ params }: PageProps<"/cliente/ordens/[id]">) {
  const { id } = await params;
  const order = await ownedOrder(await requireCustomer(), id);
  if (!order) notFound();

  return (
    <NarrowPage title={`${order.vehicle.brand} ${order.vehicle.model}`}>
      <ClientOrderView order={order} quoteHref={`/cliente/ordens/${id}/orcamento`} />
      <Link href="/cliente" className={buttonClasses("secondary", "lg")}>
        Voltar ao histórico
      </Link>
    </NarrowPage>
  );
}
