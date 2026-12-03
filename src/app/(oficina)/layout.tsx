import { LogOut } from "lucide-react";
import { signOut } from "@/features/auth";
import { requireMechanic } from "@/shared/auth/guards";
import { MechanicShell } from "@/shared/ui/MechanicShell";

export default async function WorkshopLayout({ children }: LayoutProps<"/">) {
  await requireMechanic();

  return (
    <MechanicShell
      signOut={
        <form action={signOut.bind(null, "mechanic")}>
          <button type="submit" aria-label="Sair" className="grid size-11 place-items-center rounded-md text-muted hover:bg-subtle hover:text-fg">
            <LogOut size={20} aria-hidden />
          </button>
        </form>
      }
    >
      {children}
    </MechanicShell>
  );
}
