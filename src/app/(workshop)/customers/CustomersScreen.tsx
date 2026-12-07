"use client";

import { Plus, SearchX, UserPlus, Users } from "lucide-react";
import { CustomerForm, CustomerList } from "@/features/customers";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { useCan } from "@/shared/auth/session";
import type { CustomerSummary } from "@/shared/data/model";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Modal } from "@/shared/ui/Modal";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SearchForm } from "@/shared/ui/SearchForm";
import { ListSkeleton } from "@/shared/ui/Skeletons";

export function CustomersScreen({ search }: { search: string }) {
  const found = useResource<CustomerSummary[]>(`/customers?${new URLSearchParams({ search })}`);
  const writes = useCan("customers.write");
  const waiting = pending(<ListSkeleton />, found);
  const customers = found.data ?? [];
  const total = found.data ? `${customers.length} ${customers.length === 1 ? "cadastrado" : "cadastrados"}` : " ";

  return (
    <>
      <PageHeader
        kicker={search ? `Busca: ${search}` : total}
        title="Clientes"
        action={
          writes && (
            <Modal
              title="Novo cliente"
              description="Nome, celular e o código para ele acompanhar."
              icon={UserPlus}
              triggerClassName={buttonClasses()}
              trigger={
                <>
                  <Plus size={18} aria-hidden />
                  Novo cliente
                </>
              }
            >
              <CustomerForm />
            </Modal>
          )
        }
      />
      <SearchForm action="/customers" label="Nome, celular ou placa" defaultValue={search} />
      {waiting ??
        (customers.length ? (
          <CustomerList customers={customers} />
        ) : (
          <EmptyState icon={search ? SearchX : Users} title="Nenhum cliente encontrado" description="Busque por outro termo ou cadastre um cliente novo." />
        ))}
    </>
  );
}
