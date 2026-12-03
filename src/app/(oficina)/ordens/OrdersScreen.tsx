"use client";

import { ClipboardList, SearchX } from "lucide-react";
import type { OrderStatus } from "@/shared/data/model";
import { useDatabase } from "@/shared/data/store";
import { listOrderSummaries } from "@/shared/data/summaries";
import { EmptyState } from "@/shared/ui/EmptyState";
import { FilterPills } from "@/shared/ui/FilterPills";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SearchForm } from "@/shared/ui/SearchForm";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";
import { type ViewMode, ViewToggle } from "@/shared/ui/ViewToggle";

const filters: { slug: string; label: string; status?: OrderStatus }[] = [
  { slug: "", label: "Todas" },
  { slug: "abertas", label: "Abertas", status: "open" },
  { slug: "aguardando", label: "Aguardando", status: "awaitingApproval" },
  { slug: "execucao", label: "Em execução", status: "inProgress" },
  { slug: "concluidas", label: "Concluídas", status: "finished" },
];

export function OrdersScreen({ search, slug, view }: { search: string; slug: string; view: ViewMode }) {
  const database = useDatabase();
  if (!database) return <WorkshopSkeleton />;
  const current = filters.find((filter) => filter.slug === slug) ?? filters[0];
  const all = listOrderSummaries(database, { search });
  const countOf = (status?: OrderStatus) => (status ? all.filter((summary) => summary.order.status === status).length : all.length);
  const shown = current.status ? all.filter((summary) => summary.order.status === current.status) : all;
  const hrefFor = (filterSlug: string, mode: ViewMode) => {
    const query = new URLSearchParams({ ...(filterSlug && { situacao: filterSlug }), ...(search && { busca: search }), ...(mode === "list" && { modo: "lista" }) }).toString();
    return query ? `/ordens?${query}` : "/ordens";
  };

  return (
    <>
      <PageHeader kicker={search ? `Busca: ${search}` : `${all.length} ${all.length === 1 ? "ordem" : "ordens"}`} title="Ordens de serviço" />
      <div className="grid gap-4">
        <div className="flex gap-2">
          <SearchForm action="/ordens" label="Placa, cliente ou OS" defaultValue={search} hidden={{ situacao: current.slug, modo: view === "list" ? "lista" : undefined }} />
          <ViewToggle mode={view} hrefFor={(mode) => hrefFor(current.slug, mode)} />
        </div>
        <FilterPills
          label="Situação"
          options={filters.map((filter) => ({ href: hrefFor(filter.slug, view), label: filter.label, count: countOf(filter.status), active: filter === current }))}
        />
      </div>
      {shown.length ? (
        <OrderList view={view} rows={shown.map(workshopOrderRow)} />
      ) : (
        <EmptyState icon={search ? SearchX : ClipboardList} title="Nenhuma ordem aqui" description="Troque o filtro ou a busca." />
      )}
    </>
  );
}
