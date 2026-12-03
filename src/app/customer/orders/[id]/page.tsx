import type { Metadata } from "next";
import { CustomerOrderScreen } from "./CustomerOrderScreen";

export const metadata: Metadata = { title: "Serviço" };

export default async function CustomerOrderPage({ params }: PageProps<"/customer/orders/[id]">) {
  return <CustomerOrderScreen id={(await params).id} view="order" />;
}
