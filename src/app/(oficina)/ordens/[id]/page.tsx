import type { Metadata } from "next";
import { headers } from "next/headers";
import { publicOrigin } from "@/features/orders";
import { requireMechanic } from "@/shared/auth/guards";
import { OrderScreen } from "./OrderScreen";

export const metadata: Metadata = { title: "Ordem de serviço" };

export default async function OrderPage({ params, searchParams }: PageProps<"/ordens/[id]">) {
  await requireMechanic();
  const { id } = await params;
  const tab = (await searchParams).aba === "orcamento" ? "orcamento" : "servicos";
  const requestHeaders = await headers();
  const { origin, reachable } = publicOrigin(requestHeaders.get("host")!, requestHeaders.get("x-forwarded-proto") ?? "http");

  return <OrderScreen id={id} tab={tab} origin={origin} reachable={reachable} />;
}
