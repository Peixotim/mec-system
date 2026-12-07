"use client";

import { ClipboardList, SearchX, Trash2 } from "lucide-react";
import Link from "next/link";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { useCan } from "@/shared/auth/session";
import type { OrderStatus, OrderSummary } from "@/shared/data/model";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { EmptyState } from "@/shared/ui/EmptyState";
import { FilterPills } from "@/shared/ui/FilterPills";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SearchForm } from "@/shared/ui/SearchForm";
import { ListSkeleton } from "@/shared/ui/Skeletons";
import { type ViewMode, ViewToggle } from "@/shared/ui/ViewToggle";

const filters: { label: string; status?: OrderStatus }[] = [
  { label: "Todas" },
  { label: "Abertas", status: "open" },
  { label: "Aguardando", status: "awaitingApproval" },
  { label: "Em execução", status: "inProgress" },
  { label: "Concluídas", status: "finished" },
];

export function OrdersScreen({ search, status, view }: { search: string; status: string; view: ViewMode }) {
  const orders = useResource<OrderSummary[]>(`/orders?${new URLSearchParams({ search })}`);
  const opensTrash = useCan("order.delete");
  const waiting = pending(<ListSkeleton />, orders);
  const current = filters.find((filter) => filter.status === status) ?? filters[0];
  const all = orders.data ?? [];
  const total = orders.data ? `${all.length} ${all.length === 1 ? "ordem" : "ordens"}` : " ";
  const countOf = (status?: OrderStatus) => (status ? all.filter((summary) => summary.status === status).length : all.length);
  const shown = current.status ? all.filter((summary) => summary.status === current.status) : all;
  const hrefFor = (filterStatus: OrderStatus | undefined, mode: ViewMode) => {
    const query = new URLSearchParams({ ...(filterStatus && { status: filterStatus }), ...(search && { search }), ...(mode === "list" && { view: mode }) }).toString();
    return query ? `/orders?${query}` : "/orders";
  };

  return (
    <>
      <PageHeader
        kicker={search ? `Busca: ${search}` : total}
        title="Ordens de serviço"
        action={
          opensTrash && (
            <Link href="/orders/trash" className={buttonClasses("ghost")}>
              <Trash2 size={18} aria-hidden />
              Lixeira
            </Link>
          )
        }
      />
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
      {waiting ??
        (shown.length ? (
          <OrderList view={view} rows={shown.map(workshopOrderRow)} />
        ) : (
          <EmptyState icon={search ? SearchX : ClipboardList} title="Nenhuma ordem aqui" description="Troque o filtro ou a busca." />
        ))}
    </>
  );
}
