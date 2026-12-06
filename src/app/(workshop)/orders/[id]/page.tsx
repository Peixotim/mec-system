import type { Metadata } from "next";
import { headers } from "next/headers";
import { publicOrigin } from "@/features/orders";
import { OrderScreen } from "./OrderScreen";

export const metadata: Metadata = { title: "Ordem de serviço" };

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const tab = (await searchParams).tab === "quote" ? "quote" : "services";
  const requestHeaders = await headers();
  const { origin, reachable } = publicOrigin(
    requestHeaders.get("host")!,
    requestHeaders.get("x-forwarded-proto") ?? "http",
    process.env.NEXT_PUBLIC_SITE_URL,
  );

  return <OrderScreen id={id} tab={tab} origin={origin} reachable={reachable} />;
}
