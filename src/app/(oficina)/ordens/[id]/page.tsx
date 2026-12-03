import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryForm, EntryList, publicOrigin, QrPanel, StatusControl } from "@/features/orders";
import { ItemForm, MechanicQuote } from "@/features/quotes";
import { requireMechanic } from "@/shared/auth/guards";
import { getCustomer } from "@/shared/data/customers";
import { getOrder } from "@/shared/data/orders";
import { getVehicle } from "@/shared/data/vehicles";
import { formatDate } from "@/shared/lib/date";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { Disclosure } from "@/shared/ui/Disclosure";
import { PageHeader } from "@/shared/ui/PageHeader";
import { panelClasses } from "@/shared/ui/panelClasses";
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
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
        description={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
            OS {formatOrderNumber(order.number)} ·
            <Link href={`/veiculos/${vehicle.id}`} className="inline-flex min-h-11 items-center text-link">{vehicle.plate}</Link> ·
            <Link href={`/clientes/${owner.id}`} className="inline-flex min-h-11 items-center text-link">{owner.name}</Link>
            <StatusBadge status={order.status} />
          </span>
        }
        back={{ href: "/ordens", label: "Ordens" }}
      />
      <div className={`${panelClasses} grid gap-1 p-4 print:hidden`}>
        <p className="text-sm text-muted">
          Relato · {formatDate(order.createdAt)} · {order.mileageKm.toLocaleString("pt-BR")} km
        </p>
        <p className="whitespace-pre-line">{order.complaint}</p>
      </div>
      {!editable && <QrPanel path={`/os/${order.token}`} origin={origin} reachable={reachable} />}
      <div className="grid gap-6 print:hidden">
        <StatusControl orderId={order.id} status={order.status} />
        <SegmentedLinks
          label="Seções da ordem"
          options={[
            { href: `/ordens/${order.id}`, label: "Serviços", active: tab === "servicos" },
            { href: `/ordens/${order.id}?aba=orcamento`, label: "Orçamento", active: tab === "orcamento" },
          ]}
        />
        {tab === "servicos" && (
          <div className="grid gap-4">
            <EntryList order={order} />
            {editable && (
              <Disclosure title="Registrar serviço">
                <EntryForm orderId={order.id} />
              </Disclosure>
            )}
          </div>
        )}
        {tab === "orcamento" && (
          <div className="grid gap-4">
            <MechanicQuote order={order} />
            {editable && (
              <Disclosure title="Adicionar item">
                <ItemForm orderId={order.id} />
              </Disclosure>
            )}
          </div>
        )}
      </div>
    </>
  );
}
