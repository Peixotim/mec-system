"use client";

import { redirect, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { pending } from "@/shared/api/pending";
import { signOut, useMe, useStaff } from "@/shared/auth/session";
import { MechanicShell } from "@/shared/ui/MechanicShell";
import { NarrowSkeleton } from "@/shared/ui/Skeletons";

export function WorkshopGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const me = useMe();
  const staff = useStaff();
  if (staff === undefined) return pending(<NarrowSkeleton />, me);
  if (!staff) redirect("/login");

  return (
    <MechanicShell
      staff={staff}
      signOut={async () => {
        await signOut();
        router.push("/login");
      }}
    >
      {children}
    </MechanicShell>
  );
}
