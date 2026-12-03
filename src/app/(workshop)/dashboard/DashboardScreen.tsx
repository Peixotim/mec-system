"use client";

import { ArrowRight, CarFront } from "lucide-react";
import Link from "next/link";
import { dashboardStats, RevenueCard, YardCard } from "@/features/orders";
import { useCan } from "@/shared/auth/staffSession";
import { useDatabase } from "@/shared/data/store";
import { listOrderSummaries } from "@/shared/data/summaries";
import { shopTimeZone } from "@/shared/lib/date";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { DemoDataNotice } from "@/shared/ui/DemoDataNotice";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Hello } from "@/shared/ui/Hello";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SearchForm } from "@/shared/ui/SearchForm";
import { Section } from "@/shared/ui/Section";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";

const today = new Intl.DateTimeFormat("pt-BR", { timeZone: shopTimeZone, weekday: "long", day: "numeric", month: "long" });

export function DashboardScreen() {
  const database = useDatabase();
  const seesRevenue = useCan("revenue.view");
  const resetsData = useCan("team.manage");
  if (!database) return <WorkshopSkeleton />;
  const now = new Date();
  const summaries = listOrderSummaries(database);
  const active = summaries.filter((summary) => summary.order.status !== "finished");
  const stats = dashboardStats(summaries.map((summary) => summary.order), now);

  return (
    <>
      <div className="grid animate-rise gap-5 lg:grid-cols-[1fr_minmax(0,24rem)] lg:items-end">
        <PageHeader kicker={today.format(now)} title={<><Hello />, oficina</>} />
        <SearchForm action="/orders" label="Placa, cliente ou OS" />
      </div>
      <div style={{ animationDelay: "80ms" }} className={`grid animate-rise gap-4 ${seesRevenue ? "lg:grid-cols-[1.35fr_1fr]" : ""}`}>
        {seesRevenue && <RevenueCard stats={stats} />}
        <YardCard stats={stats} now={now} />
      </div>
      <Section
        title="Na oficina agora"
        count={active.length}
        action={
          <Link href="/orders" className={buttonClasses("ghost")}>
            Ver todas
            <ArrowRight size={16} aria-hidden />
          </Link>
        }
      >
        {active.length ? (
          <OrderList view="cards" rows={active.map(workshopOrderRow)} />
        ) : (
          <EmptyState icon={CarFront} title="Pátio vazio" description="Quando o próximo carro chegar, abra a ordem pelo botão Nova ordem." />
        )}
      </Section>
      {resetsData && <DemoDataNotice />}
    </>
  );
}
