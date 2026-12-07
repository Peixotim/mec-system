import type { Metadata } from "next";
import { NewOrderScreen } from "./NewOrderScreen";

export const metadata: Metadata = { title: "Nova ordem" };

export default async function NewOrderPage({ searchParams }: PageProps<"/orders/new">) {
  const { plate, search, customer, new: fresh } = await searchParams;
  const text = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");

  return <NewOrderScreen plate={text(plate)} search={text(search)} customerId={text(customer)} fresh={text(fresh) !== ""} />;
}
