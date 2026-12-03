import type { Metadata } from "next";
import { requireMechanic } from "@/shared/auth/guards";
import { viewMode } from "@/shared/ui/ViewToggle";
import { OrdersScreen } from "./OrdersScreen";

export const metadata: Metadata = { title: "Ordens de serviço" };

export default async function OrdersPage({ searchParams }: PageProps<"/ordens">) {
  await requireMechanic();
  const { busca, situacao, modo } = await searchParams;

  return <OrdersScreen search={typeof busca === "string" ? busca : ""} slug={typeof situacao === "string" ? situacao : ""} view={viewMode(modo)} />;
}
