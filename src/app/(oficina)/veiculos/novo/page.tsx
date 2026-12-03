import type { Metadata } from "next";
import { requireMechanic } from "@/shared/auth/guards";
import { NewVehicleScreen } from "./NewVehicleScreen";

export const metadata: Metadata = { title: "Novo veículo" };

export default async function NewVehiclePage({ searchParams }: PageProps<"/veiculos/novo">) {
  await requireMechanic();
  const { cliente } = await searchParams;

  return <NewVehicleScreen customerId={typeof cliente === "string" ? cliente : ""} />;
}
