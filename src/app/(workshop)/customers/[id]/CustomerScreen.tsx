"use client";

import { CarFront, KeyRound, Pencil, Phone, Plus } from "lucide-react";
import Link from "next/link";
import { CustomerForm } from "@/features/customers";
import { VehicleList } from "@/features/vehicles";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { useCan } from "@/shared/auth/session";
import type { CustomerDetail } from "@/shared/data/model";
import { shopTimeZone } from "@/shared/lib/date";
import { formatPhone } from "@/shared/lib/phone";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Modal } from "@/shared/ui/Modal";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Section } from "@/shared/ui/Section";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";

const since = new Intl.DateTimeFormat("pt-BR", { timeZone: shopTimeZone, month: "long", year: "numeric" });

export function CustomerScreen({ id }: { id: string }) {
  const detail = useResource<CustomerDetail>(`/customers/${encodeURIComponent(id)}`);
  const writes = useCan("customers.write");
  const waiting = pending(<WorkshopSkeleton />, detail);
  if (waiting) return waiting;
  const customer = detail.data!;
  const { vehicles } = customer;
  const addVehicle = writes && (
    <Link href={`/vehicles/new?customer=${customer.id}`} className={buttonClasses("secondary")}>
      <Plus size={18} aria-hidden />
      Adicionar veículo
    </Link>
  );

  return (
    <>
      <PageHeader
        back={{ href: "/customers", label: "Clientes" }}
        kicker={`Cliente desde ${since.format(new Date(customer.createdAt))}`}
        title={customer.name}
        description={
          <a href={`tel:+55${customer.phone}`} className="inline-flex min-h-11 items-center gap-2 font-semibold tabular-nums text-fg hover:text-link">
            <Phone size={16} aria-hidden />
            {formatPhone(customer.phone)}
          </a>
        }
      />
      {customer.accessCode && (
        <section aria-labelledby="accessTitle" className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-fg p-5 text-page shadow-card [--kicker-color:color-mix(in_oklab,var(--bg-page)_72%,transparent)]">
          <div className="grid gap-1">
            <h2 id="accessTitle" className="kicker inline-flex items-center gap-2">
              <KeyRound size={13} strokeWidth={2.5} aria-hidden />
              Acesso do cliente
            </h2>
            <p className="text-sm text-page/75">Entra com o celular e este código.</p>
          </div>
          <p className="select-all font-display text-4xl leading-none font-extrabold tracking-[0.18em] tabular-nums">{customer.accessCode}</p>
        </section>
      )}
      <Section title="Veículos" count={vehicles.length} action={addVehicle}>
        {vehicles.length ? (
          <VehicleList vehicles={vehicles} />
        ) : (
          <EmptyState icon={CarFront} title="Nenhum veículo" description="Adicione o carro deste cliente para abrir uma ordem." />
        )}
      </Section>
      {writes && (
        <Modal title="Editar dados do cliente" icon={Pencil}>
          <CustomerForm customer={customer} />
        </Modal>
      )}
    </>
  );
}
