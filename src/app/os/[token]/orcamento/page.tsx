import type { Metadata } from "next";
import Link from "next/link";
import { ClientQuote } from "@/features/quotes";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { loadClientOrder } from "../loadClientOrder";

export const metadata: Metadata = { title: "Orçamento" };

export default async function PublicQuotePage({ params }: PageProps<"/os/[token]/orcamento">) {
  const { token } = await params;
  const order = await loadClientOrder(token);

  return (
    <NarrowPage title="Orçamento" description={`${order.vehicle.brand} ${order.vehicle.model} · ${order.vehicle.plate}`}>
      <ClientQuote order={order} />
      <Link href={`/os/${token}`} className={buttonClasses("secondary", "lg")}>
        Voltar ao serviço
      </Link>
    </NarrowPage>
  );
}
