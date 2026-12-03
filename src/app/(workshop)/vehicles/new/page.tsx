import type { Metadata } from "next";
import { NewVehicleScreen } from "./NewVehicleScreen";

export const metadata: Metadata = { title: "Novo veículo" };

export default async function NewVehiclePage({ searchParams }: PageProps<"/vehicles/new">) {
  const { customer } = await searchParams;

  return <NewVehicleScreen customerId={typeof customer === "string" ? customer : ""} />;
}
