import type { Metadata } from "next";
import { viewMode } from "@/shared/ui/ViewToggle";
import { OrdersScreen } from "./OrdersScreen";

export const metadata: Metadata = { title: "Ordens de serviço" };

export default async function OrdersPage({ searchParams }: PageProps<"/orders">) {
  const { search, status, view } = await searchParams;

  return <OrdersScreen search={typeof search === "string" ? search : ""} status={typeof status === "string" ? status : ""} view={viewMode(view)} />;
}
