import type { Metadata } from "next";
import { requireMechanic } from "@/shared/auth/guards";
import { NewOrderScreen } from "./NewOrderScreen";

export const metadata: Metadata = { title: "Nova ordem" };

export default async function NewOrderPage({ searchParams }: PageProps<"/ordens/nova">) {
  await requireMechanic();
  const { placa } = await searchParams;

  return <NewOrderScreen typed={typeof placa === "string" ? placa : ""} />;
}
