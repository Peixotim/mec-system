import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { description: "Veja o que foi feito no seu carro: fotos de antes e depois, orçamento item por item e a situação do serviço." };

export default function TrackLayout({ children }: { children: ReactNode }) {
  return children;
}
