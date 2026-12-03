"use client";

import { LogOut } from "lucide-react";
import { redirect, useRouter } from "next/navigation";
import { VehicleHistory } from "@/features/vehicles";
import { endCustomerSession, useCustomerId } from "@/shared/auth/customerSession";
import { getCustomer } from "@/shared/data/customers";
import { useDatabase } from "@/shared/data/store";
import { listOrderSummaries } from "@/shared/data/summaries";
import { listVehicles, vehicleStatus } from "@/shared/data/vehicles";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Hello } from "@/shared/ui/Hello";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { NarrowSkeleton } from "@/shared/ui/Skeletons";

const entriesLabel = (count: number) =>
  count === 0 ? "Nenhum serviço registrado ainda" : `${count} ${count === 1 ? "serviço registrado" : "serviços registrados"}`;

export function CustomerAreaScreen() {
  const router = useRouter();
  const database = useDatabase();
  const customerId = useCustomerId();
  if (!database || customerId === undefined) return <NarrowSkeleton />;
  const customer = customerId && getCustomer(database, customerId);
  if (!customer) redirect("/customer/login");
  const summaries = listOrderSummaries(database);
  const vehicles = listVehicles(database, customer.id);

  return (
    <NarrowPage kicker="Área do cliente" title={<><Hello />, {customer.name.split(" ")[0]}</>} description="Seus carros e tudo que a oficina registrou.">
      <div className={`grid gap-8 ${vehicles.length > 1 ? "lg:grid-cols-2 lg:items-start" : ""}`}>
        {vehicles.map((vehicle) => {
          const own = summaries.filter((summary) => summary.vehicle.id === vehicle.id);
          return (
            <VehicleHistory
              key={vehicle.id}
              vehicle={vehicle}
              status={vehicleStatus(own.map((summary) => summary.order))}
              rows={own.map(({ order, totalCents }) => ({
                href: `/customer/orders/${order.id}`,
                number: order.number,
                plate: vehicle.plate,
                title: order.complaint,
                subtitle: entriesLabel(order.entries.length),
                status: order.status,
                createdAt: order.createdAt,
                totalCents,
              }))}
            />
          );
        })}
      </div>
      <button
        type="button"
        className={`${buttonClasses("ghost")} lg:justify-self-center`}
        onClick={() => {
          endCustomerSession();
          router.push("/");
        }}
      >
        <LogOut size={18} aria-hidden />
        Sair
      </button>
    </NarrowPage>
  );
}
