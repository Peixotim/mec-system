import { ArrowRight, Wrench } from "lucide-react";
import Link from "next/link";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { NarrowPage } from "@/shared/ui/NarrowPage";

export default function HomePage() {
  return (
    <NarrowPage title="Acompanhe o seu carro" description="Veja o que foi feito, com fotos e valores.">
      <div className="grid gap-3">
        <Link href="/cliente/entrar" className={buttonClasses("primary", "lg")}>
          Sou cliente
          <ArrowRight size={18} aria-hidden />
        </Link>
        <Link href="/entrar" className={buttonClasses("secondary", "lg")}>
          <Wrench size={18} aria-hidden />
          Acesso da oficina
        </Link>
      </div>
    </NarrowPage>
  );
}
