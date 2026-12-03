import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { VehicleForm } from "@/features/vehicles";
import { requireMechanic } from "@/shared/auth/guards";
import { getCustomer } from "@/shared/data/customers";
import { PageHeader } from "@/shared/ui/PageHeader";

export const metadata: Metadata = { title: "Novo veículo" };

export default async function NewVehiclePage({ searchParams }: PageProps<"/veiculos/novo">) {
  await requireMechanic();
  const { cliente } = await searchParams;
  const customer = typeof cliente === "string" ? await getCustomer(cliente) : null;
  if (!customer) redirect("/clientes");

  return (
    <div className="grid max-w-xl gap-6">
      <PageHeader title="Novo veículo" description={customer.name} back={{ href: `/clientes/${customer.id}`, label: customer.name }} />
      <VehicleForm customerId={customer.id} />
    </div>
  );
}
