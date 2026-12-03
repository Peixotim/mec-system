import type { Metadata } from "next";
import { MechanicSignIn } from "@/features/auth";
import { NarrowPage } from "@/shared/ui/NarrowPage";

export const metadata: Metadata = { title: "Acesso da oficina" };

export default function MechanicSignInPage() {
  return (
    <NarrowPage title="Acesso da oficina" description="Entre para abrir e acompanhar ordens de serviço.">
      <MechanicSignIn />
    </NarrowPage>
  );
}
