import type { Metadata } from "next";
import { CarFront, Pencil, Phone, Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerForm } from "@/features/customers";
import { VehicleList } from "@/features/vehicles";
import { requireMechanic } from "@/shared/auth/guards";
import { getCustomer } from "@/shared/data/customers";
import { listOrders } from "@/shared/data/orders";
import { listVehicles, vehicleStatus } from "@/shared/data/vehicles";
import { shopTimeZone } from "@/shared/lib/date";
import { formatPhone } from "@/shared/lib/phone";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Disclosure } from "@/shared/ui/Disclosure";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Section } from "@/shared/ui/Section";

export const metadata: Metadata = { title: "Cliente" };

const since = new Intl.DateTimeFormat("pt-BR", { timeZone: shopTimeZone, month: "long", year: "numeric" });

export default async function CustomerPage({ params }: PageProps<"/clientes/[id]">) {
  await requireMechanic();
  const customer = await getCustomer((await params).id);
  if (!customer) notFound();
  const [vehicles, orders] = await Promise.all([listVehicles(customer.id), listOrders()]);
  const addVehicle = (
    <Link href={`/veiculos/novo?cliente=${customer.id}`} className={buttonClasses("secondary")}>
      <Plus size={18} aria-hidden />
      Adicionar veículo
    </Link>
  );

  return (
    <>
      <PageHeader
        back={{ href: "/clientes", label: "Clientes" }}
        kicker={`Cliente desde ${since.format(new Date(customer.createdAt))}`}
        title={customer.name}
        description={
          <a href={`tel:+55${customer.phone}`} className="inline-flex min-h-11 items-center gap-2 font-semibold tabular-nums text-fg hover:text-link">
            <Phone size={16} aria-hidden />
            {formatPhone(customer.phone)}
          </a>
        }
      />
      <Section title="Veículos" count={vehicles.length} action={addVehicle}>
        {vehicles.length ? (
          <VehicleList
            vehicles={vehicles.map((vehicle) => ({
              ...vehicle,
              status: vehicleStatus(orders.filter((order) => order.vehicleId === vehicle.id)),
            }))}
          />
        ) : (
          <EmptyState icon={CarFront} title="Nenhum veículo" description="Adicione o carro deste cliente para abrir uma ordem." />
        )}
      </Section>
      <Disclosure title="Editar dados do cliente" icon={Pencil}>
        <CustomerForm customer={customer} />
      </Disclosure>
    </>
  );
}
