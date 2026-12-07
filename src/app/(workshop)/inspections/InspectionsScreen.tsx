"use client";

import { ArrowRight, ClipboardCheck, SearchX } from "lucide-react";
import Link from "next/link";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { inspectionStage, inspectionStageLabels, type InspectionStage } from "@/shared/data/inspections";
import type { OrderSummary } from "@/shared/data/model";
import { formatDate } from "@/shared/lib/date";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { EmptyState } from "@/shared/ui/EmptyState";
import { FilterPills } from "@/shared/ui/FilterPills";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PlateTag } from "@/shared/ui/PlateTag";
import { SearchForm } from "@/shared/ui/SearchForm";
import { ListSkeleton } from "@/shared/ui/Skeletons";

const filters: { label: string; stage?: InspectionStage }[] = [
  { label: "Todas" },
  { label: "Não feitas", stage: "pending" },
  { label: "Aguardando aceite", stage: "waiting" },
  { label: "Aceitas", stage: "accepted" },
  { label: "Falta entrega", stage: "delivery" },
  { label: "Entregues", stage: "delivered" },
];

const outlined = "bg-subtle text-fg shadow-[inset_0_0_0_1px_var(--action-primary)]";

const tones: Record<InspectionStage, string> = {
  pending: "bg-soft text-onsoft",
  waiting: outlined,
  accepted: "bg-subtle text-fg",
  delivery: outlined,
  delivered: "bg-fg text-page",
};

const count = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`;

function toRow(order: OrderSummary) {
  const { inspection } = order;
  const finished = order.status === "finished";
  const stage = inspectionStage(inspection, finished);
  const missed = !inspection && finished;
  return {
    order,
    stage,
    label: missed ? "Concluída sem vistoria" : inspectionStageLabels[stage],
    detail: inspection
      ? `${count(inspection.damages, "avaria", "avarias")} · ${count(inspection.photos, "foto", "fotos")}`
      : missed ? "Entrada não registrada" : "Fazer a vistoria",
  };
}

function InspectionCard({ row }: { row: ReturnType<typeof toRow> }) {
  const { order } = row;
  const { vehicle, owner } = order;
  return (
    <Link href={`/orders/${order.id}/inspection`} className="press lift group grid h-full content-between gap-4 rounded-xl bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PlateTag plate={vehicle.plate} />
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${tones[row.stage]}`}>{row.label}</span>
      </div>
      <div className="grid min-w-0 gap-1">
        <p className="truncate font-display text-xl font-extrabold tracking-[-0.03em]">
          {vehicle.brand} {vehicle.model} {vehicle.year}
        </p>
        <p className="truncate text-sm text-muted">
          {owner.name} · OS {formatOrderNumber(order.number)} · {formatDate(order.createdAt)}
        </p>
      </div>
      <p className="flex items-center justify-between gap-3 border-t border-line pt-3 text-sm font-semibold tabular-nums">
        {row.detail}
        <ArrowRight size={18} aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5" />
      </p>
    </Link>
  );
}

export function InspectionsScreen({ search, stage }: { search: string; stage: string }) {
  const orders = useResource<OrderSummary[]>(`/orders?${new URLSearchParams({ search })}`);
  const waiting = pending(<ListSkeleton />, orders);
  const current = filters.find((filter) => filter.stage === stage) ?? filters[0];
  const all = (orders.data ?? []).map(toRow);
  const inStage = (wanted?: InspectionStage) => (wanted ? all.filter((row) => row.stage === wanted) : all);
  const shown = inStage(current.stage);
  const missing = inStage("pending").length;
  const hrefFor = (wanted?: InspectionStage) => {
    const query = new URLSearchParams({ ...(wanted && { stage: wanted }), ...(search && { search }) }).toString();
    return query ? `/inspections?${query}` : "/inspections";
  };

  return (
    <>
      <PageHeader kicker={orders.data ? `${count(all.length - missing, "feita", "feitas")} · ${count(missing, "não feita", "não feitas")}` : " "} title="Vistorias" />
      <div className="grid gap-4">
        <div className="flex">
          <SearchForm action="/inspections" label="Placa, cliente ou OS" defaultValue={search} hidden={{ stage: current.stage }} />
        </div>
        <FilterPills label="Situação" options={filters.map((filter) => ({ href: hrefFor(filter.stage), label: filter.label, count: inStage(filter.stage).length, active: filter === current }))} />
      </div>
      {waiting ??
        (shown.length ? (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((row) => (
              <li key={row.order.id}>
                <InspectionCard row={row} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={search ? SearchX : ClipboardCheck} title="Nenhuma vistoria aqui" description="Troque o filtro ou a busca." />
        ))}
    </>
  );
}
