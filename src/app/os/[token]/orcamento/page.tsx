import type { Metadata } from "next";
import { PublicOrderScreen } from "../PublicOrderScreen";

export const metadata: Metadata = { title: "Orçamento" };

export default async function PublicQuotePage({ params }: PageProps<"/os/[token]/orcamento">) {
  return <PublicOrderScreen token={(await params).token} view="quote" />;
}
