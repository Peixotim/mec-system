"use client";

import { redirect } from "next/navigation";
import { VehicleForm } from "@/features/vehicles";
import { Allowed } from "@/shared/auth/Allowed";
import { getCustomer } from "@/shared/data/customers";
import { useDatabase } from "@/shared/data/store";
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
  const database = useDatabase();
  if (!database) return <WorkshopSkeleton />;
  const customer = getCustomer(database, customerId);
  if (!customer) redirect("/customers");

  return (
    <FormColumn>
      <PageHeader kicker={customer.name} title="Novo veículo" back={{ href: `/customers/${customer.id}`, label: customer.name }} />
      <div className="rounded-xl bg-surface p-5 shadow-card sm:p-8">
        <VehicleForm customerId={customer.id} />
      </div>
    </FormColumn>
  );
}
