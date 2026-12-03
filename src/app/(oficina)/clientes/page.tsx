import type { Metadata } from "next";
import { CustomersScreen } from "./CustomersScreen";

export const metadata: Metadata = { title: "Clientes" };

export default async function CustomersPage({ searchParams }: PageProps<"/clientes">) {
  const { busca } = await searchParams;

  return <CustomersScreen search={typeof busca === "string" ? busca : ""} />;
}
