import type { Metadata } from "next";
import { CustomerScreen } from "./CustomerScreen";

export const metadata: Metadata = { title: "Cliente" };

export default async function CustomerPage({ params }: PageProps<"/clientes/[id]">) {
  return <CustomerScreen id={(await params).id} />;
}
