import type { Metadata } from "next";
import { PublicOrderScreen } from "../PublicOrderScreen";

export const metadata: Metadata = { title: "Vistoria" };

export default async function PublicInspectionPage({ params }: PageProps<"/track/[token]/inspection">) {
  return <PublicOrderScreen token={(await params).token} view="inspection" />;
}
