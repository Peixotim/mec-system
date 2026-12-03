"use client";

import { redirect, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { endStaffSession, useStaff } from "@/shared/auth/staffSession";
import { MechanicShell } from "@/shared/ui/MechanicShell";
import { NarrowSkeleton } from "@/shared/ui/Skeletons";

export function WorkshopGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const staff = useStaff();
  if (staff === undefined) return <NarrowSkeleton />;
  if (!staff) redirect("/entrar");

  return (
    <MechanicShell
      staff={staff}
      signOut={() => {
        endStaffSession();
        router.push("/entrar");
      }}
    >
      {children}
    </MechanicShell>
  );
}
