"use client";

import { ClipboardList, Pencil, Plus, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VehicleForm, VehicleStatusBadge } from "@/features/vehicles";
import { useCan } from "@/shared/auth/staffSession";
import { getCustomer } from "@/shared/data/customers";
import { useDatabase } from "@/shared/data/store";
import { listOrderSummaries } from "@/shared/data/summaries";
import { getVehicle, vehicleStatus } from "@/shared/data/vehicles";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Modal } from "@/shared/ui/Modal";
import { EmptyState } from "@/shared/ui/EmptyState";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PlateTag } from "@/shared/ui/PlateTag";
import { Section } from "@/shared/ui/Section";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";

export function VehicleScreen({ id }: { id: string }) {
  const database = useDatabase();
  const writes = useCan("customers.write");
  const opensOrders = useCan("order.open");
  if (!database) return <WorkshopSkeleton />;
  const vehicle = getVehicle(database, id);
  if (!vehicle) notFound();
  const owner = getCustomer(database, vehicle.customerId);
  const summaries = listOrderSummaries(database, { vehicleId: vehicle.id });

  return (
    <>
      <PageHeader
        back={{ href: `/customers/${vehicle.customerId}`, label: owner?.name ?? "Cliente" }}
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
          opensOrders && (
            <Link href={`/orders/new?plate=${vehicle.plate}`} className={buttonClasses()}>
              <Plus size={18} aria-hidden />
              Nova ordem
            </Link>
          )
        }
      />
      <Section title="Histórico" count={summaries.length}>
        {summaries.length ? (
          <OrderList rows={summaries.map(workshopOrderRow)} />
        ) : (
          <EmptyState icon={ClipboardList} title="Sem ordens ainda" description="Abra a primeira ordem de serviço deste veículo." />
        )}
      </Section>
      {writes && (
        <Modal title="Editar dados do veículo" icon={Pencil}>
          <VehicleForm customerId={vehicle.customerId} vehicle={vehicle} />
        </Modal>
      )}
    </>
  );
}
