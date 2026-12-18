"use client";

import { CalendarDays, Gauge, PackagePlus, Receipt, UserRound, Wrench } from "lucide-react";
import Link from "next/link";
import { InspectionLink } from "@/features/inspection";
import { EntryForm, EntryList, QrPanel, StatusControl, TrashOrderButton } from "@/features/orders";
import { ItemForm, MechanicQuote, QuoteShare } from "@/features/quotes";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { useCan } from "@/shared/auth/session";
import type { OrderDetail } from "@/shared/data/model";
import { formatDate, relativeDay } from "@/shared/lib/date";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { Modal } from "@/shared/ui/Modal";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PlateTag } from "@/shared/ui/PlateTag";
import { SegmentedLinks } from "@/shared/ui/SegmentedLinks";
import { DetailSkeleton } from "@/shared/ui/Skeletons";
import { StatusBadge } from "@/shared/ui/StatusBadge";

type OrderScreenProps = { id: string; tab: "services" | "quote"; origin: string; reachable: boolean };

export function OrderScreen({ id, tab, origin, reachable }: OrderScreenProps) {
  const detail = useResource<OrderDetail>(`/orders/${encodeURIComponent(id)}`);
  const writesService = useCan("service.write");
  const changesStatus = useCan("status.change");
  const writesQuote = useCan("quote.write");
  const seesCost = useCan("cost.view");
  const removesOrder = useCan("order.delete");
  const waiting = pending(<DetailSkeleton />, detail);
  if (waiting) return waiting;
  const order = detail.data!;
  const { vehicle, owner } = order;
  const editable = order.status !== "finished";

  return (
    <>
      <PageHeader
        back={{ href: "/orders", label: "Ordens" }}
        kicker={`OS ${formatOrderNumber(order.number)} · aberta ${relativeDay(order.createdAt, new Date())}`}
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link href={`/vehicles/${vehicle.id}`} aria-label={`Veículo ${vehicle.plate}`} className="press inline-flex min-h-11 items-center">
              <PlateTag plate={vehicle.plate} />
            </Link>
            <Link href={`/customers/${owner.id}`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-fg hover:text-link">
              <UserRound size={16} aria-hidden />
              {owner.name}
            </Link>
            <StatusBadge status={order.status} />
          </span>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <aside className="grid gap-4 lg:sticky lg:top-8 lg:col-start-2 lg:row-start-1">
          {!editable && <QrPanel order={order} origin={origin} reachable={reachable} />}
          <InspectionLink
            href={`/orders/${order.id}/inspection`}
            progress={order.inspection}
            finished={!editable}
          />
          <div className="print:hidden">
            <StatusControl orderId={order.id} status={order.status} editable={changesStatus} />
          </div>
          {removesOrder && (
            <div className="print:hidden">
              <TrashOrderButton orderId={order.id} />
            </div>
          )}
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
              { href: `/orders/${order.id}`, label: "Serviços", icon: Wrench, active: tab === "services" },
              { href: `/orders/${order.id}?tab=quote`, label: "Orçamento", icon: Receipt, active: tab === "quote" },
            ]}
          />
          {tab === "services" && (
            <div key="services" className="grid animate-rise gap-4">
              <EntryList order={order} editable={editable && writesService} />
              {editable && writesService && (
                <Modal title="Registrar serviço" description="O cliente lê o título e os detalhes." icon={Wrench}>
                  <EntryForm orderId={order.id} />
                </Modal>
              )}
            </div>
          )}
          {tab === "quote" && (
            <div key="quote" className="grid animate-rise gap-4">
              <MechanicQuote order={order} editable={editable && writesQuote} showCost={seesCost} />
              {editable && writesQuote && (
                <Modal title="Adicionar item" description="Peça ou mão de obra do orçamento." icon={PackagePlus}>
                  <ItemForm orderId={order.id} showCost={seesCost} />
                </Modal>
              )}
              {order.items.length > 0 && <QuoteShare order={order} origin={origin} reachable={reachable} canSend={changesStatus} />}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
