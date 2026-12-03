import type { Metadata } from "next";
import { TeamScreen } from "./TeamScreen";

export const metadata: Metadata = { title: "Equipe" };

export default function TeamPage() {
  return <TeamScreen />;
}
