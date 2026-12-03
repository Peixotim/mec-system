import type { Metadata } from "next";
import { CustomerForm } from "@/features/customers";
import { requireMechanic } from "@/shared/auth/guards";
import { PageHeader } from "@/shared/ui/PageHeader";

export const metadata: Metadata = { title: "Novo cliente" };

export default async function NewCustomerPage() {
  await requireMechanic();

  return (
    <div className="grid max-w-xl gap-6">
      <PageHeader title="Novo cliente" back={{ href: "/clientes", label: "Clientes" }} />
      <CustomerForm />
    </div>
  );
}
