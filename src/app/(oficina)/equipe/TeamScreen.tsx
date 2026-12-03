"use client";

import { Plus, UserPlus } from "lucide-react";
import { StaffForm, TeamList } from "@/features/team";
import { Allowed } from "@/shared/auth/Allowed";
import { useStaff } from "@/shared/auth/staffSession";
import { useDatabase } from "@/shared/data/store";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { Modal } from "@/shared/ui/Modal";
import { PageHeader } from "@/shared/ui/PageHeader";

export function TeamScreen() {
  const database = useDatabase();
  const staff = useStaff();

  return (
    <Allowed permission="team.manage">
      {database && staff && (
        <>
          <PageHeader
            kicker={`${database.staff.length} ${database.staff.length === 1 ? "acesso" : "acessos"}`}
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
          <TeamList members={database.staff} currentId={staff.id} />
        </>
      )}
    </Allowed>
  );
}
