import type { Metadata } from "next";
import { InspectionScreen } from "./InspectionScreen";

export const metadata: Metadata = { title: "Vistoria" };

export default async function InspectionPage({ params, searchParams }: PageProps<"/orders/[id]/inspection">) {
  return <InspectionScreen id={(await params).id} step={Number((await searchParams).step)} />;
}
