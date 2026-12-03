"use client";

import { CalendarDays, Gauge, PackagePlus, Receipt, UserRound, Wrench } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryForm, EntryList, QrPanel, StatusControl } from "@/features/orders";
import { ItemForm, MechanicQuote } from "@/features/quotes";
import { getCustomer } from "@/shared/data/customers";
import { getOrder } from "@/shared/data/orders";
import { useDatabase } from "@/shared/data/store";
import { getVehicle } from "@/shared/data/vehicles";
import { formatDate, relativeDay } from "@/shared/lib/date";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { Modal } from "@/shared/ui/Modal";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PlateTag } from "@/shared/ui/PlateTag";
import { SegmentedLinks } from "@/shared/ui/SegmentedLinks";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";
import { StatusBadge } from "@/shared/ui/StatusBadge";

type OrderScreenProps = { id: string; tab: "servicos" | "orcamento"; origin: string; reachable: boolean };

export function OrderScreen({ id, tab, origin, reachable }: OrderScreenProps) {
  const database = useDatabase();
  if (!database) return <WorkshopSkeleton />;
  const order = getOrder(database, id);
  if (!order) notFound();
  const vehicle = getVehicle(database, order.vehicleId)!;
  const owner = getCustomer(database, vehicle.customerId)!;
  const editable = order.status !== "finished";

  return (
    <>
      <PageHeader
        back={{ href: "/ordens", label: "Ordens" }}
        kicker={`OS ${formatOrderNumber(order.number)} · aberta ${relativeDay(order.createdAt, new Date())}`}
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link href={`/veiculos/${vehicle.id}`} aria-label={`Veículo ${vehicle.plate}`} className="press inline-flex min-h-11 items-center">
              <PlateTag plate={vehicle.plate} />
            </Link>
            <Link href={`/clientes/${owner.id}`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-fg hover:text-link">
              <UserRound size={16} aria-hidden />
              {owner.name}
            </Link>
            <StatusBadge status={order.status} />
          </span>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <aside className="grid gap-4 lg:sticky lg:top-8 lg:col-start-2 lg:row-start-1">
          {!editable && <QrPanel path={`/os/${order.token}`} origin={origin} reachable={reachable} />}
          <div className="print:hidden">
            <StatusControl orderId={order.id} status={order.status} />
          </div>
          <section aria-labelledby="complaintTitle" className="grid gap-3 rounded-xl bg-surface p-5 shadow-card print:hidden">
            <h2 id="complaintTitle" className="kicker">
              Relato do cliente
            </h2>
            <p className="font-display text-lg leading-snug font-bold tracking-[-0.02em] whitespace-pre-line">{order.complaint}</p>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={15} aria-hidden />
                {formatDate(order.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Gauge size={15} aria-hidden />
                {order.mileageKm.toLocaleString("pt-BR")} km
              </span>
            </p>
          </section>
        </aside>
        <div className="grid gap-5 print:hidden lg:col-start-1 lg:row-start-1">
          <SegmentedLinks
            label="Seções da ordem"
            options={[
              { href: `/ordens/${order.id}`, label: "Serviços", icon: Wrench, active: tab === "servicos" },
              { href: `/ordens/${order.id}?aba=orcamento`, label: "Orçamento", icon: Receipt, active: tab === "orcamento" },
            ]}
          />
          {tab === "servicos" && (
            <div key="servicos" className="grid animate-rise gap-4">
              <EntryList order={order} />
              {editable && (
                <Modal title="Registrar serviço" description="O cliente lê o título e os detalhes." icon={Wrench}>
                  <EntryForm orderId={order.id} />
                </Modal>
              )}
            </div>
          )}
          {tab === "orcamento" && (
            <div key="orcamento" className="grid animate-rise gap-4">
              <MechanicQuote order={order} />
              {editable && (
                <Modal title="Adicionar item" description="Peça ou mão de obra do orçamento." icon={PackagePlus}>
                  <ItemForm orderId={order.id} />
                </Modal>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
