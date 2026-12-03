import type { Metadata } from "next";
import { CustomerAreaScreen } from "./CustomerAreaScreen";

export const metadata: Metadata = { title: "Meus serviços" };

export default function CustomerAreaPage() {
  return <CustomerAreaScreen />;
}
