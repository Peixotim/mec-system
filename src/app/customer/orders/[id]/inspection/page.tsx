import type { Metadata } from "next";
import { CustomerOrderScreen } from "../CustomerOrderScreen";

export const metadata: Metadata = { title: "Vistoria" };

export default async function CustomerInspectionPage({ params }: PageProps<"/customer/orders/[id]/inspection">) {
  return <CustomerOrderScreen id={(await params).id} view="inspection" />;
}
