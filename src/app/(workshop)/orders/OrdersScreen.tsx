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

const filters: { label: string; status?: OrderStatus }[] = [
  { label: "Todas" },
  { label: "Abertas", status: "open" },
  { label: "Aguardando", status: "awaitingApproval" },
  { label: "Em execução", status: "inProgress" },
  { label: "Concluídas", status: "finished" },
];

export function OrdersScreen({ search, status, view }: { search: string; status: string; view: ViewMode }) {
  const database = useDatabase();
  if (!database) return <WorkshopSkeleton />;
  const current = filters.find((filter) => filter.status === status) ?? filters[0];
  const all = listOrderSummaries(database, { search });
  const countOf = (status?: OrderStatus) => (status ? all.filter((summary) => summary.order.status === status).length : all.length);
  const shown = current.status ? all.filter((summary) => summary.order.status === current.status) : all;
  const hrefFor = (filterStatus: OrderStatus | undefined, mode: ViewMode) => {
    const query = new URLSearchParams({ ...(filterStatus && { status: filterStatus }), ...(search && { search }), ...(mode === "list" && { view: mode }) }).toString();
    return query ? `/orders?${query}` : "/orders";
  };

  return (
    <>
      <PageHeader kicker={search ? `Busca: ${search}` : `${all.length} ${all.length === 1 ? "ordem" : "ordens"}`} title="Ordens de serviço" />
      <div className="grid gap-4">
        <div className="flex gap-2">
          <SearchForm action="/orders" label="Placa, cliente ou OS" defaultValue={search} hidden={{ status: current.status, view: view === "list" ? view : undefined }} />
          <ViewToggle mode={view} hrefFor={(mode) => hrefFor(current.status, mode)} />
        </div>
        <FilterPills
          label="Situação"
          options={filters.map((filter) => ({ href: hrefFor(filter.status, view), label: filter.label, count: countOf(filter.status), active: filter === current }))}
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
