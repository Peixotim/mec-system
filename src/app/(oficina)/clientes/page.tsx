import type { Metadata } from "next";
import { requireMechanic } from "@/shared/auth/guards";
import { CustomersScreen } from "./CustomersScreen";

export const metadata: Metadata = { title: "Clientes" };

export default async function CustomersPage({ searchParams }: PageProps<"/clientes">) {
  await requireMechanic();
  const { busca } = await searchParams;

  return <CustomersScreen search={typeof busca === "string" ? busca : ""} />;
}
