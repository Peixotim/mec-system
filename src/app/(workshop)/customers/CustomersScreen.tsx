"use client";

import { Plus, SearchX, UserPlus, Users } from "lucide-react";
import { CustomerForm, CustomerList } from "@/features/customers";
import { useCan } from "@/shared/auth/staffSession";
import { listCustomers } from "@/shared/data/customers";
import { useDatabase } from "@/shared/data/store";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Modal } from "@/shared/ui/Modal";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SearchForm } from "@/shared/ui/SearchForm";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";

export function CustomersScreen({ search }: { search: string }) {
  const database = useDatabase();
  const writes = useCan("customers.write");
  if (!database) return <WorkshopSkeleton />;
  const customers = listCustomers(database, search);
  const { vehicles } = database;

  return (
    <>
      <PageHeader
        kicker={search ? `Busca: ${search}` : `${customers.length} ${customers.length === 1 ? "cadastrado" : "cadastrados"}`}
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
      {customers.length ? (
        <CustomerList
          customers={customers.map((customer) => ({
            ...customer,
            plates: vehicles.filter((vehicle) => vehicle.customerId === customer.id).map((vehicle) => vehicle.plate),
          }))}
        />
      ) : (
        <EmptyState icon={search ? SearchX : Users} title="Nenhum cliente encontrado" description="Busque por outro termo ou cadastre um cliente novo." />
      )}
    </>
  );
}
