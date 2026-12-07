"use client";

import { Plus, UserPlus } from "lucide-react";
import { StaffForm, TeamList } from "@/features/team";
import { Allowed } from "@/shared/auth/Allowed";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { useStaff } from "@/shared/auth/session";
import type { Staff } from "@/shared/data/model";
import { PageSkeleton } from "@/shared/ui/Skeletons";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Modal } from "@/shared/ui/Modal";
import { PageHeader } from "@/shared/ui/PageHeader";

export function TeamScreen() {
  return (
    <Allowed permission="team.manage">
      <Team />
    </Allowed>
  );
}

function Team() {
  const staff = useStaff();
  const team = useResource<Staff[]>("/staff");
  const waiting = pending(<PageSkeleton layout="rows" />, team);
  if (waiting) return waiting;
  const members = team.data!;

  return (
    <>
      <PageHeader
        kicker={`${members.length} ${members.length === 1 ? "acesso" : "acessos"}`}
        title="Equipe"
        description="Quem entra no sistema e o que cada um pode fazer."
        action={
          <Modal
            title="Novo acesso"
            description="Cada pessoa entra com o próprio usuário."
            icon={UserPlus}
            triggerClassName={buttonClasses()}
            trigger={
              <>
                <Plus size={18} aria-hidden />
                Novo acesso
              </>
            }
          >
            <StaffForm />
          </Modal>
        }
      />
      <TeamList members={members} currentId={staff!.id} />
    </>
  );
}
