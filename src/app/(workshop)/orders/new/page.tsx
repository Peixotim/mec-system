import type { Metadata } from "next";
import { NewOrderScreen } from "./NewOrderScreen";

export const metadata: Metadata = { title: "Nova ordem" };

export default async function NewOrderPage({ searchParams }: PageProps<"/orders/new">) {
  const { plate } = await searchParams;

  return <NewOrderScreen typed={typeof plate === "string" ? plate : ""} />;
}
