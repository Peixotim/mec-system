import type { Metadata } from "next";
import { CalendarDays, Gauge, Receipt, UserRound, Wrench } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryForm, EntryList, publicOrigin, QrPanel, StatusControl } from "@/features/orders";
import { ItemForm, MechanicQuote } from "@/features/quotes";
import { requireMechanic } from "@/shared/auth/guards";
import { getCustomer } from "@/shared/data/customers";
import { getOrder } from "@/shared/data/orders";
import { getVehicle } from "@/shared/data/vehicles";
import { formatDate, relativeDay } from "@/shared/lib/date";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { Disclosure } from "@/shared/ui/Disclosure";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PlateTag } from "@/shared/ui/PlateTag";
import { SegmentedLinks } from "@/shared/ui/SegmentedLinks";
import { StatusBadge } from "@/shared/ui/StatusBadge";

export const metadata: Metadata = { title: "Ordem de serviço" };

export default async function OrderPage({ params, searchParams }: PageProps<"/ordens/[id]">) {
  await requireMechanic();
  const order = await getOrder((await params).id);
  if (!order) notFound();
  const vehicle = (await getVehicle(order.vehicleId))!;
  const owner = (await getCustomer(vehicle.customerId))!;
  const tab = (await searchParams).aba === "orcamento" ? "orcamento" : "servicos";
  const editable = order.status !== "finished";
  const requestHeaders = await headers();
  const { origin, reachable } = publicOrigin(requestHeaders.get("host")!, requestHeaders.get("x-forwarded-proto") ?? "http");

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
                <Disclosure title="Registrar serviço">
                  <EntryForm orderId={order.id} />
                </Disclosure>
              )}
            </div>
          )}
          {tab === "orcamento" && (
            <div key="orcamento" className="grid animate-rise gap-4">
              <MechanicQuote order={order} />
              {editable && (
                <Disclosure title="Adicionar item">
                  <ItemForm orderId={order.id} />
                </Disclosure>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
