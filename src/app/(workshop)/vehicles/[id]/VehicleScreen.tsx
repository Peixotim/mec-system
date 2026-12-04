"use client";

import { ClipboardList, Pencil, Plus, UserRound } from "lucide-react";
import Link from "next/link";
import { VehicleForm, VehicleStatusBadge } from "@/features/vehicles";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { useCan } from "@/shared/auth/session";
import type { VehicleDetail } from "@/shared/data/model";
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
  const detail = useResource<VehicleDetail>(`/vehicles/${encodeURIComponent(id)}`);
  const writes = useCan("customers.write");
  const opensOrders = useCan("order.open");
  const waiting = pending(<WorkshopSkeleton />, detail);
  if (waiting) return waiting;
  const vehicle = detail.data!;
  const { owner, orders } = vehicle;

  return (
    <>
      <PageHeader
        back={{ href: `/customers/${owner.id}`, label: owner.name }}
        kicker={(
          <span className="inline-flex items-center gap-1.5">
            <UserRound size={13} strokeWidth={2.5} aria-hidden />
            {owner.name}
          </span>
        )}
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
        description={
          <span className="flex flex-wrap items-center gap-3">
            <PlateTag plate={vehicle.plate} size="lg" />
            <VehicleStatusBadge status={vehicle.status} />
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
      <Section title="Histórico" count={orders.length}>
        {orders.length ? (
          <OrderList rows={orders.map(workshopOrderRow)} />
        ) : (
          <EmptyState icon={ClipboardList} title="Sem ordens ainda" description="Abra a primeira ordem de serviço deste veículo." />
        )}
      </Section>
      {writes && (
        <Modal title="Editar dados do veículo" icon={Pencil}>
          <VehicleForm customerId={owner.id} vehicle={vehicle} />
        </Modal>
      )}
    </>
  );
}
