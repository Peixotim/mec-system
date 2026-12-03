import type { Metadata } from "next";
import { requireMechanic } from "@/shared/auth/guards";
import { CustomerScreen } from "./CustomerScreen";

export const metadata: Metadata = { title: "Cliente" };

export default async function CustomerPage({ params }: PageProps<"/clientes/[id]">) {
  await requireMechanic();

  return <CustomerScreen id={(await params).id} />;
}
