"use client";

import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import type { CustomerDetail, CustomerSummary, OwnedVehicle } from "@/shared/data/model";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { CustomerPicker, IntakeForm } from "@/features/orders";
import { Allowed } from "@/shared/auth/Allowed";
import { formatPhone } from "@/shared/lib/phone";
import { normalizePlate } from "@/shared/lib/plate";
import { Avatar } from "@/shared/ui/Avatar";
import { FormColumn } from "@/shared/ui/FormColumn";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PlateTag } from "@/shared/ui/PlateTag";
import { SearchForm } from "@/shared/ui/SearchForm";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";

type Params = { plate: string; search: string; customerId: string; fresh: boolean };

const backToSearch = { href: "/orders/new", label: "Voltar à busca" };

export function NewOrderScreen(params: Params) {
  return (
    <Allowed permission="order.open">
      <NewOrder {...params} />
    </Allowed>
  );
}

function NewOrder({ plate: typed, search, customerId, fresh }: Params) {
  const plate = normalizePlate(typed);
  if (customerId) return <ChosenCustomer id={customerId} />;
  if (plate) return <ChosenPlate plate={plate} />;
  if (fresh) return <NewCustomerAndCar />;
  // An invalid plate is just something the person typed, so it is searched.
  return <FindCustomer text={search || typed} />;
}

function FindCustomer({ text }: { text: string }) {
  const found = useResource<CustomerSummary[]>(`/customers?${new URLSearchParams({ search: text })}`);
  const waiting = pending(<WorkshopSkeleton />, found);
  if (waiting) return waiting;
  const plate = normalizePlate(text);

  return (
    <FormColumn>
      <PageHeader kicker="Passo 1 de 2" title="Nova ordem" description="Busque o cliente ou o carro. Se não achar, cadastre." />
      <SearchForm key={text} action="/orders/new" label="Placa, nome ou celular" defaultValue={text} />
      <CustomerPicker customers={found.data!} newHref={plate ? `/orders/new?plate=${plate}` : "/orders/new?new=1"} />
    </FormColumn>
  );
}

function ChosenCustomer({ id }: { id: string }) {
  const found = useResource<CustomerDetail>(`/customers/${encodeURIComponent(id)}`);
  const waiting = pending(<WorkshopSkeleton />, found);
  if (waiting) return waiting;
  const customer = found.data!;

  return (
    <FormColumn>
      <PageHeader kicker="Passo 2 de 2" title="Nova ordem" description="Cliente já cadastrado. Falta o carro e o atendimento." back={{ href: "/orders/new", label: "Trocar cliente" }} />
      <div className="flex items-center gap-4 rounded-xl bg-surface p-4 shadow-card">
        <Avatar name={customer.name} />
        <span className="grid min-w-0 gap-0.5">
          <span className="truncate font-display text-lg font-extrabold tracking-[-0.02em]">{customer.name}</span>
          <span className="text-sm text-muted tabular-nums">{formatPhone(customer.phone)}</span>
        </span>
      </div>
      <IntakeForm key={customer.id} customer={{ id: customer.id }} />
    </FormColumn>
  );
}

function ChosenPlate({ plate }: { plate: string }) {
  const found = useResource<OwnedVehicle[]>(`/vehicles?plate=${plate}`);
  const waiting = pending(<WorkshopSkeleton />, found);
  if (waiting) return waiting;
  const vehicle = found.data![0];

  return (
    <FormColumn>
      <PageHeader kicker="Passo 2 de 2" title="Nova ordem" description={vehicle ? "Veículo já cadastrado. Falta o atendimento." : `Placa ${plate} nova. Cadastre cliente e veículo.`} back={backToSearch} />
      {vehicle && (
        <Link href={`/vehicles/${vehicle.id}`} className="press lift flex items-center gap-4 rounded-xl bg-surface p-4 shadow-card">
          <PlateTag plate={vehicle.plate} size="lg" />
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="truncate font-display text-lg font-extrabold tracking-[-0.02em]">
              {vehicle.brand} {vehicle.model} {vehicle.year}
            </span>
            <span className="flex items-center gap-2 text-sm text-muted">
              <Avatar name={vehicle.owner.name} size="sm" />
              {vehicle.owner.name}
            </span>
          </span>
          <ChevronRight size={18} aria-hidden className="text-muted" />
        </Link>
      )}
      <IntakeForm key={plate} vehicleId={vehicle?.id} plate={plate} />
    </FormColumn>
  );
}

function NewCustomerAndCar() {
  return (
    <FormColumn>
      <PageHeader kicker="Passo 2 de 2" title="Nova ordem" description="Cliente e carro novos." back={backToSearch} />
      <IntakeForm />
    </FormColumn>
  );
}
