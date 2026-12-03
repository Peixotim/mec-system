"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { EmptyState } from "@/shared/ui/EmptyState";

export default function WorkshopError({ retry }: { retry: () => void }) {
  return (
    <EmptyState
      icon={TriangleAlert}
      title="Não foi possível carregar esta tela"
      description="Confira a conexão e tente de novo."
      action={
        <button type="button" onClick={() => retry()} className={buttonClasses()}>
          <RotateCcw size={18} aria-hidden />
          Tentar de novo
        </button>
      }
    />
  );
}
