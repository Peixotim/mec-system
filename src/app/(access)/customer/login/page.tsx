import type { Metadata } from "next";
import { CustomerSignIn } from "@/features/auth";

export const metadata: Metadata = {
  title: "Acompanhe seu carro",
  description: "Entre com seu celular e o código de 6 números para ver as fotos, o orçamento e o andamento do serviço.",
};

export default function CustomerSignInPage() {
  return <CustomerSignIn />;
}
