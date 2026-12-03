import { signOut } from "@/features/auth";
import { requireMechanic } from "@/shared/auth/guards";
import { MechanicShell } from "@/shared/ui/MechanicShell";

export default async function WorkshopLayout({ children }: LayoutProps<"/">) {
  await requireMechanic();

  return <MechanicShell signOut={signOut.bind(null, "mechanic")}>{children}</MechanicShell>;
}
