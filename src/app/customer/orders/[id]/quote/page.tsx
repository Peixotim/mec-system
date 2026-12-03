import type { Metadata } from "next";
import { CustomerOrderScreen } from "../CustomerOrderScreen";

export const metadata: Metadata = { title: "Orçamento" };

export default async function CustomerQuotePage({ params }: PageProps<"/customer/orders/[id]/quote">) {
  return <CustomerOrderScreen id={(await params).id} view="quote" />;
}
