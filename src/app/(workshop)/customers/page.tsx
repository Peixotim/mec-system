import type { Metadata } from "next";
import { CustomersScreen } from "./CustomersScreen";

export const metadata: Metadata = { title: "Clientes" };

export default async function CustomersPage({ searchParams }: PageProps<"/customers">) {
  const { search } = await searchParams;

  return <CustomersScreen search={typeof search === "string" ? search : ""} />;
}
