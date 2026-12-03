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
    <div className="grid w-full max-w-xl gap-6">
      <PageHeader kicker={customer.name} title="Novo veículo" back={{ href: `/clientes/${customer.id}`, label: customer.name }} />
      <div className="rounded-xl bg-surface p-5 shadow-card">
        <VehicleForm customerId={customer.id} />
      </div>
    </div>
  );
}
