import type { Metadata } from "next";
import { ClipboardList, SearchX } from "lucide-react";
import { requireMechanic } from "@/shared/auth/guards";
import type { OrderStatus } from "@/shared/data/model";
import { listOrderSummaries } from "@/shared/data/summaries";
import { EmptyState } from "@/shared/ui/EmptyState";
import { FilterPills } from "@/shared/ui/FilterPills";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SearchForm } from "@/shared/ui/SearchForm";
import { type ViewMode, viewMode, ViewToggle } from "@/shared/ui/ViewToggle";

export const metadata: Metadata = { title: "Ordens de serviço" };

const filters: { slug: string; label: string; status?: OrderStatus }[] = [
  { slug: "", label: "Todas" },
  { slug: "abertas", label: "Abertas", status: "open" },
  { slug: "aguardando", label: "Aguardando", status: "awaitingApproval" },
  { slug: "execucao", label: "Em execução", status: "inProgress" },
  { slug: "concluidas", label: "Concluídas", status: "finished" },
];

export default async function OrdersPage({ searchParams }: PageProps<"/ordens">) {
  await requireMechanic();
  const { busca, situacao, modo } = await searchParams;
  const search = typeof busca === "string" ? busca : "";
  const view = viewMode(modo);
  const current = filters.find((filter) => filter.slug === situacao) ?? filters[0];
  const all = await listOrderSummaries({ search });
  const countOf = (status?: OrderStatus) => (status ? all.filter((summary) => summary.order.status === status).length : all.length);
  const shown = current.status ? all.filter((summary) => summary.order.status === current.status) : all;
  const hrefFor = (slug: string, mode: ViewMode) => {
    const query = new URLSearchParams({ ...(slug && { situacao: slug }), ...(search && { busca: search }), ...(mode === "list" && { modo: "lista" }) }).toString();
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
