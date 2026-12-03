import type { Metadata } from "next";
import { MechanicSignIn } from "@/features/auth";

export const metadata: Metadata = { title: "Acesso da oficina" };

export default function MechanicSignInPage() {
  return <MechanicSignIn />;
}
