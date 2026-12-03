import type { Metadata } from "next";
import { ClipboardList, Pencil, Plus, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VehicleForm, VehicleStatusBadge } from "@/features/vehicles";
import { requireMechanic } from "@/shared/auth/guards";
import { getCustomer } from "@/shared/data/customers";
import { listOrderSummaries } from "@/shared/data/summaries";
import { getVehicle, vehicleStatus } from "@/shared/data/vehicles";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Disclosure } from "@/shared/ui/Disclosure";
import { EmptyState } from "@/shared/ui/EmptyState";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PlateTag } from "@/shared/ui/PlateTag";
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
        back={{ href: `/clientes/${vehicle.customerId}`, label: owner?.name ?? "Cliente" }}
        kicker={owner && (
          <span className="inline-flex items-center gap-1.5">
            <UserRound size={13} strokeWidth={2.5} aria-hidden />
            {owner.name}
          </span>
        )}
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
        description={
          <span className="flex flex-wrap items-center gap-3">
            <PlateTag plate={vehicle.plate} size="lg" />
            <VehicleStatusBadge status={vehicleStatus(summaries.map((summary) => summary.order))} />
          </span>
        }
        action={
          <Link href={`/ordens/nova?placa=${vehicle.plate}`} className={buttonClasses()}>
            <Plus size={18} aria-hidden />
            Nova ordem
          </Link>
        }
      />
      <Section title="Histórico" count={summaries.length}>
        {summaries.length ? (
          <OrderList rows={summaries.map(workshopOrderRow)} />
        ) : (
          <EmptyState icon={ClipboardList} title="Sem ordens ainda" description="Abra a primeira ordem de serviço deste veículo." />
        )}
      </Section>
      <Disclosure title="Editar dados do veículo" icon={Pencil}>
        <VehicleForm customerId={vehicle.customerId} vehicle={vehicle} />
      </Disclosure>
    </>
  );
}
