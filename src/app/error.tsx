"use client";

import { RotateCcw } from "lucide-react";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { NarrowPage } from "@/shared/ui/NarrowPage";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <NarrowPage kicker="Algo deu errado" title="Não foi possível carregar" description="Confira a conexão e tente de novo.">
      <button type="button" onClick={() => retry()} className={buttonClasses("primary", "lg")}>
        <RotateCcw size={18} strokeWidth={2.5} aria-hidden />
        Tentar de novo
      </button>
    </NarrowPage>
  );
}
