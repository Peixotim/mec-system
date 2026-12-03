import type { Metadata } from "next";
import { CustomerSignIn } from "@/features/auth";
import { NarrowPage } from "@/shared/ui/NarrowPage";

export const metadata: Metadata = { title: "Meus serviços" };

export default function CustomerSignInPage() {
  return (
    <NarrowPage title="Meus serviços" description="Informe a placa e o celular para ver o histórico.">
      <CustomerSignIn />
    </NarrowPage>
  );
}
