import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VehicleForm, VehicleStatusBadge } from "@/features/vehicles";
import { requireMechanic } from "@/shared/auth/guards";
import { listOrderSummaries } from "@/shared/data/summaries";
import { getCustomer } from "@/shared/data/customers";
import { getVehicle, vehicleStatus } from "@/shared/data/vehicles";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Disclosure } from "@/shared/ui/Disclosure";
import { EmptyState } from "@/shared/ui/EmptyState";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Section } from "@/shared/ui/Section";

export const metadata: Metadata = { title: "Veículo" };

export default async function VehiclePage({ params }: PageProps<"/veiculos/[id]">) {
  await requireMechanic();
  const vehicle = await getVehicle((await params).id);
  if (!vehicle) notFound();
  const [owner, summaries] = await Promise.all([getCustomer(vehicle.customerId), listOrderSummaries({ vehicleId: vehicle.id })]);

  return (
    <>
      <PageHeader
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="tabular-nums">{vehicle.plate}</span>
            <VehicleStatusBadge status={vehicleStatus(summaries.map((summary) => summary.order))} />
          </span>
        }
        back={{ href: `/clientes/${vehicle.customerId}`, label: owner?.name ?? "Cliente" }}
        action={<Link href={`/ordens/nova?placa=${vehicle.plate}`} className={buttonClasses()}>Nova ordem</Link>}
      />
      <Section title="Histórico">
        {summaries.length ? (
          <OrderList rows={summaries.map(workshopOrderRow)} />
        ) : (
          <EmptyState title="Sem ordens ainda" description="Abra a primeira ordem de serviço deste veículo." />
        )}
      </Section>
      <Disclosure title="Editar dados do veículo">
        <VehicleForm customerId={vehicle.customerId} vehicle={vehicle} />
      </Disclosure>
    </>
  );
}
