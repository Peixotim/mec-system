import type { Metadata } from "next";
import Link from "next/link";
import { DashboardStats, dashboardStats } from "@/features/orders";
import { requireMechanic } from "@/shared/auth/guards";
import { listOrderSummaries } from "@/shared/data/summaries";
import { shopTimeZone } from "@/shared/lib/date";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { EmptyState } from "@/shared/ui/EmptyState";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SearchForm } from "@/shared/ui/SearchForm";
import { Section } from "@/shared/ui/Section";

export const metadata: Metadata = { title: "Painel" };

const today = new Intl.DateTimeFormat("pt-BR", { timeZone: shopTimeZone, weekday: "long", day: "numeric", month: "long" });

export default async function DashboardPage() {
  await requireMechanic();
  const summaries = await listOrderSummaries();
  const active = summaries.filter((summary) => summary.order.status !== "finished");

  return (
    <>
      <PageHeader
        title="Painel"
        description={<span className="inline-block first-letter:uppercase">{today.format(new Date())}</span>}
        action={<Link href="/ordens/nova" className={buttonClasses()}>Nova ordem</Link>}
      />
      <SearchForm action="/ordens" label="Placa, cliente ou número da OS" />
      <DashboardStats stats={dashboardStats(summaries.map((summary) => summary.order), new Date())} />
      <Section title="Na oficina agora" action={<Link href="/ordens" className={buttonClasses("ghost")}>Ver todas</Link>}>
        {active.length ? (
          <OrderList rows={active.map(workshopOrderRow)} />
        ) : (
          <EmptyState title="Nenhum carro na oficina" description="Toque em Nova ordem quando o próximo chegar." />
        )}
      </Section>
    </>
  );
}
