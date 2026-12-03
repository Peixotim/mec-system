import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { signOut } from "@/features/auth";
import { VehicleHistory } from "@/features/vehicles";
import { requireCustomer } from "@/shared/auth/guards";
import { getCustomer } from "@/shared/data/customers";
import { listOrderSummaries } from "@/shared/data/summaries";
import { listVehicles, vehicleStatus } from "@/shared/data/vehicles";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Hello } from "@/shared/ui/Hello";
import { NarrowPage } from "@/shared/ui/NarrowPage";

export const metadata: Metadata = { title: "Meus serviços" };

const entriesLabel = (count: number) =>
  count === 0 ? "Nenhum serviço registrado ainda" : `${count} ${count === 1 ? "serviço registrado" : "serviços registrados"}`;

export default async function CustomerAreaPage() {
  const customerId = await requireCustomer();
  const [customer, vehicles, summaries] = await Promise.all([getCustomer(customerId), listVehicles(customerId), listOrderSummaries()]);

  return (
    <NarrowPage
      kicker="Área do cliente"
      title={<><Hello />, {customer!.name.split(" ")[0]}</>}
      description="Seus carros e tudo que a oficina registrou."
    >
      {vehicles.map((vehicle) => {
        const own = summaries.filter((summary) => summary.vehicle.id === vehicle.id);
        return (
          <VehicleHistory
            key={vehicle.id}
            vehicle={vehicle}
            status={vehicleStatus(own.map((summary) => summary.order))}
            rows={own.map(({ order, totalCents }) => ({
              href: `/cliente/ordens/${order.id}`,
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
      <form action={signOut.bind(null, "customer")} className="grid">
        <button type="submit" className={buttonClasses("ghost")}>
          <LogOut size={18} aria-hidden />
          Sair
        </button>
      </form>
    </NarrowPage>
  );
}
