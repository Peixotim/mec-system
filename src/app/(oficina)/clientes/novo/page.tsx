import type { Metadata } from "next";
import { CustomerForm } from "@/features/customers";
import { requireMechanic } from "@/shared/auth/guards";
import { FormColumn } from "@/shared/ui/FormColumn";
import { PageHeader } from "@/shared/ui/PageHeader";

export const metadata: Metadata = { title: "Novo cliente" };

export default async function NewCustomerPage() {
  await requireMechanic();

  return (
    <FormColumn>
      <PageHeader kicker="Cadastro" title="Novo cliente" back={{ href: "/clientes", label: "Clientes" }} />
      <div className="rounded-xl bg-surface p-5 shadow-card sm:p-8">
        <CustomerForm />
      </div>
    </FormColumn>
  );
}
