import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { IntakeForm } from "@/features/orders";
import { requireMechanic } from "@/shared/auth/guards";
import { getCustomer } from "@/shared/data/customers";
import { findVehicleByPlate } from "@/shared/data/vehicles";
import { normalizePlate } from "@/shared/lib/plate";
import { Avatar } from "@/shared/ui/Avatar";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PlateLookup } from "@/shared/ui/PlateLookup";
import { PlateTag } from "@/shared/ui/PlateTag";

export const metadata: Metadata = { title: "Nova ordem" };

export default async function NewOrderPage({ searchParams }: PageProps<"/ordens/nova">) {
  await requireMechanic();
  const { placa } = await searchParams;
  const typed = typeof placa === "string" ? placa : "";
  const plate = normalizePlate(typed);
  const vehicle = plate ? await findVehicleByPlate(plate) : null;
  const owner = vehicle ? await getCustomer(vehicle.customerId) : null;

  return (
    <div className="grid w-full max-w-xl gap-6">
      <PageHeader
        kicker={!plate ? "Passo 1 de 2" : "Passo 2 de 2"}
        title="Nova ordem"
        description={!plate ? "Comece pela placa do carro." : vehicle ? "Veículo já cadastrado. Falta o atendimento." : `Placa ${plate} nova. Cadastre cliente e veículo.`}
        back={plate ? { href: "/ordens/nova", label: "Trocar placa" } : undefined}
      />
      {!plate && <PlateLookup defaultValue={typed} error={typed ? "Placa inválida. Use ABC1234 ou ABC1D23." : undefined} />}
      {vehicle && (
        <Link href={`/veiculos/${vehicle.id}`} className="press lift flex items-center gap-4 rounded-xl bg-surface p-4 shadow-card">
          <PlateTag plate={vehicle.plate} size="lg" />
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="truncate font-display text-lg font-extrabold tracking-[-0.02em]">
              {vehicle.brand} {vehicle.model} {vehicle.year}
            </span>
            {owner && (
              <span className="flex items-center gap-2 text-sm text-muted">
                <Avatar name={owner.name} size="sm" />
                {owner.name}
              </span>
            )}
          </span>
          <ChevronRight size={18} aria-hidden className="text-muted" />
        </Link>
      )}
      {plate && <IntakeForm key={plate} vehicleId={vehicle?.id} plate={plate} />}
    </div>
  );
}
