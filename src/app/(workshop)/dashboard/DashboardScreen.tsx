"use client";

import { ArrowRight, CarFront } from "lucide-react";
import Link from "next/link";
import { RevenueCard, YardCard } from "@/features/orders";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import type { Dashboard, OrderSummary } from "@/shared/data/model";
import { shopTimeZone } from "@/shared/lib/date";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Hello } from "@/shared/ui/Hello";
import { OrderList } from "@/shared/ui/OrderList";
import { workshopOrderRow } from "@/shared/ui/orderRow";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SearchForm } from "@/shared/ui/SearchForm";
import { Section } from "@/shared/ui/Section";
import { DashboardSkeleton } from "@/shared/ui/Skeletons";

const today = new Intl.DateTimeFormat("pt-BR", { timeZone: shopTimeZone, weekday: "long", day: "numeric", month: "long" });

export function DashboardScreen() {
  const dashboard = useResource<Dashboard>("/dashboard");
  const orders = useResource<OrderSummary[]>("/orders");
  const waiting = pending(<DashboardSkeleton />, dashboard, orders);
  if (waiting) return waiting;
  const stats = dashboard.data!;
  const now = new Date();
  const active = orders.data!.filter((order) => order.status !== "finished");

  return (
    <>
      <div className="grid animate-rise gap-5 lg:grid-cols-[1fr_minmax(0,24rem)] lg:items-end">
        <PageHeader kicker={today.format(now)} title={<><Hello />, oficina</>} />
        <SearchForm action="/orders" label="Placa, cliente ou OS" live={false} />
      </div>
      <div style={{ animationDelay: "80ms" }} className={`grid animate-rise gap-4 ${stats.month ? "lg:grid-cols-[1.35fr_1fr]" : ""}`}>
        {stats.month && <RevenueCard month={stats.month} change={stats.revenueChange ?? null} recentTotalsCents={stats.recentTotalsCents ?? []} />}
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
    </>
  );
}
