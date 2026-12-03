import type { Metadata } from "next";
import { VehicleScreen } from "./VehicleScreen";

export const metadata: Metadata = { title: "Veículo" };

export default async function VehiclePage({ params }: PageProps<"/vehicles/[id]">) {
  return <VehicleScreen id={(await params).id} />;
}
