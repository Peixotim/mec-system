import type { Metadata } from "next";
import { requireMechanic } from "@/shared/auth/guards";
import { DashboardScreen } from "./DashboardScreen";

export const metadata: Metadata = { title: "Painel" };

export default async function DashboardPage() {
  await requireMechanic();

  return <DashboardScreen />;
}
