import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientQuote } from "@/features/quotes";
import { requireCustomer } from "@/shared/auth/guards";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { ownedOrder } from "../../../ownedOrder";

export const metadata: Metadata = { title: "Orçamento" };

export default async function CustomerQuotePage({ params }: PageProps<"/cliente/ordens/[id]/orcamento">) {
  const { id } = await params;
  const order = await ownedOrder(await requireCustomer(), id);
  if (!order) notFound();

  return (
    <NarrowPage title="Orçamento" description={`${order.vehicle.brand} ${order.vehicle.model} · ${order.vehicle.plate}`}>
      <ClientQuote order={order} />
      <Link href={`/cliente/ordens/${id}`} className={buttonClasses("secondary", "lg")}>
        Voltar ao serviço
      </Link>
    </NarrowPage>
  );
}
