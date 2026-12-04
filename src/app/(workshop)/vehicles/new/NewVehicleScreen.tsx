"use client";

import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import type { CustomerDetail } from "@/shared/data/model";
import { redirect } from "next/navigation";
import { VehicleForm } from "@/features/vehicles";
import { Allowed } from "@/shared/auth/Allowed";
import { FormColumn } from "@/shared/ui/FormColumn";
import { PageHeader } from "@/shared/ui/PageHeader";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";

export function NewVehicleScreen({ customerId }: { customerId: string }) {
  return (
    <Allowed permission="customers.write">
      <NewVehicle customerId={customerId} />
    </Allowed>
  );
}

function NewVehicle({ customerId }: { customerId: string }) {
  if (!customerId) redirect("/customers");
  return <VehicleOf customerId={customerId} />;
}

function VehicleOf({ customerId }: { customerId: string }) {
  const detail = useResource<CustomerDetail>(`/customers/${encodeURIComponent(customerId)}`);
  const waiting = pending(<WorkshopSkeleton />, detail);
  if (waiting) return waiting;
  const customer = detail.data!;

  return (
    <FormColumn>
      <PageHeader kicker={customer.name} title="Novo veículo" back={{ href: `/customers/${customer.id}`, label: customer.name }} />
      <div className="rounded-xl bg-surface p-5 shadow-card sm:p-8">
        <VehicleForm customerId={customer.id} />
      </div>
    </FormColumn>
  );
}
