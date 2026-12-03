import Link from "next/link";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { NarrowPage } from "@/shared/ui/NarrowPage";

export default function NotFound() {
  return (
    <NarrowPage title="Página não encontrada" description="O link pode estar incompleto. Confira ou volte ao início.">
      <Link href="/" className={buttonClasses("primary", "lg")}>
        Voltar ao início
      </Link>
    </NarrowPage>
  );
}
