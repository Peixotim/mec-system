"use client";

import { buttonClasses } from "@/shared/ui/buttonClasses";
import { EmptyState } from "@/shared/ui/EmptyState";

export default function WorkshopError({ retry }: { retry: () => void }) {
  return (
    <EmptyState
      title="Não foi possível carregar esta tela"
      description="Confira a conexão e tente de novo."
      action={
        <button type="button" onClick={() => retry()} className={buttonClasses()}>
          Tentar de novo
        </button>
      }
    />
  );
}
