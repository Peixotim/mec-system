"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { IntakeForm } from "@/features/orders";
import { Allowed } from "@/shared/auth/Allowed";
import { getCustomer } from "@/shared/data/customers";
import { useDatabase } from "@/shared/data/store";
import { findVehicleByPlate } from "@/shared/data/vehicles";
import { normalizePlate } from "@/shared/lib/plate";
import { Avatar } from "@/shared/ui/Avatar";
import { FormColumn } from "@/shared/ui/FormColumn";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PlateLookup } from "@/shared/ui/PlateLookup";
import { PlateTag } from "@/shared/ui/PlateTag";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";

export function NewOrderScreen({ typed }: { typed: string }) {
  return (
    <Allowed permission="order.open">
      <NewOrder typed={typed} />
    </Allowed>
  );
}

function NewOrder({ typed }: { typed: string }) {
  const database = useDatabase();
  if (!database) return <WorkshopSkeleton />;
  const plate = normalizePlate(typed);
  const vehicle = plate ? findVehicleByPlate(database, plate) : null;
  const owner = vehicle ? getCustomer(database, vehicle.customerId) : null;

  return (
    <FormColumn>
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
    </FormColumn>
  );
}
