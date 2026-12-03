import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { NarrowPage } from "@/shared/ui/NarrowPage";

export default function NotFound() {
  return (
    <NarrowPage kicker="Erro 404" title="Página não encontrada" description="O link pode estar incompleto. Confira ou volte ao início.">
      <Link href="/" className={buttonClasses("primary", "lg")}>
        <ArrowLeft size={18} strokeWidth={2.5} aria-hidden />
        Voltar ao início
      </Link>
    </NarrowPage>
  );
}
