import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerForm } from "@/features/customers";
import { VehicleList } from "@/features/vehicles";
import { requireMechanic } from "@/shared/auth/guards";
import { getCustomer } from "@/shared/data/customers";
import { listOrders } from "@/shared/data/orders";
import { listVehicles, vehicleStatus } from "@/shared/data/vehicles";
import { formatPhone } from "@/shared/lib/phone";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Disclosure } from "@/shared/ui/Disclosure";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Section } from "@/shared/ui/Section";

export const metadata: Metadata = { title: "Cliente" };

export default async function CustomerPage({ params }: PageProps<"/clientes/[id]">) {
  await requireMechanic();
  const customer = await getCustomer((await params).id);
  if (!customer) notFound();
  const [vehicles, orders] = await Promise.all([listVehicles(customer.id), listOrders()]);
  const addVehicle = (
    <Link href={`/veiculos/novo?cliente=${customer.id}`} className={buttonClasses("secondary")}>
      Adicionar veículo
    </Link>
  );

  return (
    <>
      <PageHeader
        title={customer.name}
        description={<a href={`tel:+55${customer.phone}`} className="inline-flex min-h-11 items-center tabular-nums text-link">{formatPhone(customer.phone)}</a>}
        back={{ href: "/clientes", label: "Clientes" }}
      />
      <Section title="Veículos" action={addVehicle}>
        {vehicles.length ? (
          <VehicleList
            vehicles={vehicles.map((vehicle) => ({
              ...vehicle,
              status: vehicleStatus(orders.filter((order) => order.vehicleId === vehicle.id)),
            }))}
          />
        ) : (
          <EmptyState title="Nenhum veículo" description="Adicione o carro deste cliente para abrir uma ordem." />
        )}
      </Section>
      <Disclosure title="Editar dados do cliente">
        <CustomerForm customer={customer} />
      </Disclosure>
    </>
  );
}
