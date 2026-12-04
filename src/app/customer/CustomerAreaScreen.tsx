"use client";

import { LogOut } from "lucide-react";
import { redirect, useRouter } from "next/navigation";
import { VehicleHistory } from "@/features/vehicles";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { signOut, useCustomer, useMe } from "@/shared/auth/session";
import type { CustomerOverview } from "@/shared/data/model";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Hello } from "@/shared/ui/Hello";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { NarrowSkeleton } from "@/shared/ui/Skeletons";

const entriesLabel = (count: number) =>
  count === 0 ? "Nenhum serviço registrado ainda" : `${count} ${count === 1 ? "serviço registrado" : "serviços registrados"}`;

export function CustomerAreaScreen() {
  const router = useRouter();
  const me = useMe();
  const customer = useCustomer();
  const overview = useResource<CustomerOverview>(customer ? "/me/orders" : null);
  if (customer === null) redirect("/customer/login");
  const waiting = pending(<NarrowSkeleton />, me, overview);
  if (waiting) return waiting;
  const { vehicles, customer: { name } } = overview.data!;

  return (
    <NarrowPage kicker="Área do cliente" title={<><Hello />, {name.split(" ")[0]}</>} description="Seus carros e tudo que a oficina registrou.">
      <div className={`grid gap-8 ${vehicles.length > 1 ? "lg:grid-cols-2 lg:items-start" : ""}`}>
        {vehicles.map((vehicle) => (
          <VehicleHistory
            key={vehicle.plate}
            vehicle={vehicle}
            status={vehicle.status}
            rows={vehicle.orders.map((order) => ({
              href: `/customer/orders/${order.id}`,
              number: order.number,
              plate: vehicle.plate,
              title: order.complaint,
              subtitle: entriesLabel(order.entryCount),
              status: order.status,
              createdAt: order.createdAt,
              totalCents: order.totalCents,
            }))}
          />
        ))}
      </div>
      <button
        type="button"
        className={`${buttonClasses("ghost")} lg:justify-self-center`}
        onClick={async () => {
          await signOut();
          router.push("/");
        }}
      >
        <LogOut size={18} aria-hidden />
        Sair
      </button>
    </NarrowPage>
  );
}
