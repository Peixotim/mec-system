import type { Metadata } from "next";
import { InspectionsScreen } from "./InspectionsScreen";

export const metadata: Metadata = { title: "Vistorias" };

export default async function InspectionsPage({ searchParams }: PageProps<"/inspections">) {
  const { search, stage } = await searchParams;

  return <InspectionsScreen search={typeof search === "string" ? search : ""} stage={typeof stage === "string" ? stage : ""} />;
}
