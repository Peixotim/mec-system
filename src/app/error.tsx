"use client";

import { buttonClasses } from "@/shared/ui/buttonClasses";
import { NarrowPage } from "@/shared/ui/NarrowPage";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <NarrowPage title="Não foi possível carregar" description="Confira a conexão e tente de novo.">
      <button type="button" onClick={() => retry()} className={buttonClasses("primary", "lg")}>
        Tentar de novo
      </button>
    </NarrowPage>
  );
}
