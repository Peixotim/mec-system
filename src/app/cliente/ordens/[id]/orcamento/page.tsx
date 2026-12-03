import type { Metadata } from "next";
import { CustomerOrderScreen } from "../CustomerOrderScreen";

export const metadata: Metadata = { title: "Orçamento" };

export default async function CustomerQuotePage({ params }: PageProps<"/cliente/ordens/[id]/orcamento">) {
  return <CustomerOrderScreen id={(await params).id} view="quote" />;
}
