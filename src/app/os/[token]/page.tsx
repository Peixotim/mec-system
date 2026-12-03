import type { Metadata } from "next";
import { PublicOrderScreen } from "./PublicOrderScreen";

export const metadata: Metadata = { title: "Seu serviço" };

export default async function PublicOrderPage({ params }: PageProps<"/os/[token]">) {
  return <PublicOrderScreen token={(await params).token} view="order" />;
}
