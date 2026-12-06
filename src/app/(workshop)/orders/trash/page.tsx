import type { Metadata } from "next";
import { TrashScreen } from "./TrashScreen";

export const metadata: Metadata = { title: "Lixeira" };

export default function TrashPage() {
  return <TrashScreen />;
}
