import type { Metadata } from "next";
import Link from "next/link";
import { IntakeForm } from "@/features/orders";
import { requireMechanic } from "@/shared/auth/guards";
import { getCustomer } from "@/shared/data/customers";
import { findVehicleByPlate } from "@/shared/data/vehicles";
import { normalizePlate } from "@/shared/lib/plate";
import { PageHeader } from "@/shared/ui/PageHeader";
import { panelClasses } from "@/shared/ui/panelClasses";
import { PlateLookup } from "@/shared/ui/PlateLookup";

export const metadata: Metadata = { title: "Nova ordem" };

export default async function NewOrderPage({ searchParams }: PageProps<"/ordens/nova">) {
  await requireMechanic();
  const { placa } = await searchParams;
  const typed = typeof placa === "string" ? placa : "";
  const plate = normalizePlate(typed);
  const vehicle = plate ? await findVehicleByPlate(plate) : null;
  const owner = vehicle ? await getCustomer(vehicle.customerId) : null;

  return (
    <div className="grid max-w-xl gap-6">
      <PageHeader
        title="Nova ordem"
        description={!plate ? "Comece pela placa." : vehicle ? "Veículo já cadastrado." : `Placa ${plate} nova. Cadastre cliente e veículo.`}
        back={plate ? { href: "/ordens/nova", label: "Trocar placa" } : undefined}
      />
      {!plate && <PlateLookup defaultValue={typed} error={typed ? "Placa inválida. Use ABC1234 ou ABC1D23." : undefined} />}
      {vehicle && (
        <Link href={`/veiculos/${vehicle.id}`} className={`${panelClasses} grid gap-0.5 p-4`}>
          <span className="font-semibold">
            {vehicle.brand} {vehicle.model} {vehicle.year}
          </span>
          <span className="text-sm text-muted tabular-nums">
            {vehicle.plate} · {owner?.name}
          </span>
        </Link>
      )}
      {plate && <IntakeForm key={plate} vehicleId={vehicle?.id} plate={plate} />}
    </div>
  );
}
