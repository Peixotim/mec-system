import type { Metadata } from "next";
import Link from "next/link";
import { requireMechanic } from "@/shared/auth/guards";
import type { OrderStatus } from "@/shared/data/model";
import { listOrderSummaries } from "@/shared/data/summaries";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { EmptyState } from "@/shared/ui/EmptyState";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SearchForm } from "@/shared/ui/SearchForm";
import { SegmentedLinks } from "@/shared/ui/SegmentedLinks";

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
  const { busca, situacao } = await searchParams;
  const search = typeof busca === "string" ? busca : "";
  const current = filters.find((filter) => filter.slug === situacao) ?? filters[0];
  const summaries = await listOrderSummaries({ search, status: current.status });
  const hrefFor = (slug: string) => {
    const query = new URLSearchParams({ ...(slug && { situacao: slug }), ...(search && { busca: search }) }).toString();
    return query ? `/ordens?${query}` : "/ordens";
  };

  return (
    <>
      <PageHeader title="Ordens de serviço" action={<Link href="/ordens/nova" className={buttonClasses()}>Nova ordem</Link>} />
      <SearchForm action="/ordens" label="Placa, cliente ou número da OS" defaultValue={search} hidden={{ situacao: current.slug }} />
      <SegmentedLinks
        label="Situação"
        options={filters.map((filter) => ({ href: hrefFor(filter.slug), label: filter.label, active: filter === current }))}
      />
      {summaries.length ? (
        <OrderList rows={summaries.map(workshopOrderRow)} />
      ) : (
        <EmptyState title="Nenhuma ordem aqui" description="Troque o filtro ou a busca." />
      )}
    </>
  );
}
