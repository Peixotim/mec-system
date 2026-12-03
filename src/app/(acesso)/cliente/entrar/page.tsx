import type { Metadata } from "next";
import { CustomerSignIn } from "@/features/auth";

export const metadata: Metadata = { title: "Meus serviços" };

export default function CustomerSignInPage() {
  return <CustomerSignIn />;
}
