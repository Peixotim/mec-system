import type { Metadata } from "next";
import { CustomerForm } from "@/features/customers";
import { requireMechanic } from "@/shared/auth/guards";
import { PageHeader } from "@/shared/ui/PageHeader";

export const metadata: Metadata = { title: "Novo cliente" };

export default async function NewCustomerPage() {
  await requireMechanic();

  return (
    <div className="grid w-full max-w-xl gap-6">
      <PageHeader kicker="Cadastro" title="Novo cliente" back={{ href: "/clientes", label: "Clientes" }} />
      <div className="rounded-xl bg-surface p-5 shadow-card">
        <CustomerForm />
      </div>
    </div>
  );
}
