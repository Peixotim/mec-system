import type { Metadata } from "next";
import { requireMechanic } from "@/shared/auth/guards";
import { VehicleScreen } from "./VehicleScreen";

export const metadata: Metadata = { title: "Veículo" };

export default async function VehiclePage({ params }: PageProps<"/veiculos/[id]">) {
  await requireMechanic();

  return <VehicleScreen id={(await params).id} />;
}
