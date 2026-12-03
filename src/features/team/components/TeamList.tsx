'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { roleInfo } from '@/shared/auth/permissions'
import type { Staff } from '@/shared/data/model'
import { Avatar } from '@/shared/ui/Avatar'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Modal } from '@/shared/ui/Modal'
import { removeStaffAction } from '../actions'
import { roleIcons } from '../roleIcons'
import { StaffForm } from './StaffForm'

const iconButton = 'press grid size-11 shrink-0 place-items-center rounded-md text-muted'

export function TeamList({ members, currentId }: { members: Staff[]; currentId: string }) {
  return (
    <div className="@container">
      <ul className="grid gap-3 @2xl:grid-cols-2">
        {members.map((member, index) => {
          const RoleIcon = roleIcons[member.role]
          return (
            <li key={member.id} style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }} className="flex animate-rise items-center gap-3 rounded-xl bg-surface p-4 shadow-card">
              <Avatar name={member.name} />
              <div className="grid min-w-0 flex-1 gap-1.5">
                <div className="grid">
                  <p className="truncate font-bold">{member.name}</p>
                  <p className="truncate text-sm text-muted">
                    @{member.username}
                    {member.id === currentId && ' · você'}
                  </p>
                </div>
                <span className="inline-flex h-7 w-fit items-center gap-1.5 rounded-full bg-subtle px-2.5 font-label text-[11px] font-bold">
                  <RoleIcon size={13} strokeWidth={2.5} aria-hidden />
                  {roleInfo[member.role].label}
                </span>
              </div>
              <div className="flex">
                <Modal
                  title="Editar acesso"
                  description={member.name}
                  icon={Pencil}
                  triggerClassName={`${iconButton} hover:bg-subtle hover:text-fg`}
                  trigger={
                    <>
                      <Pencil size={18} aria-hidden />
                      <span className="sr-only">Editar {member.name}</span>
                    </>
                  }
                >
                  <StaffForm member={member} />
                </Modal>
                {member.id !== currentId && (
                  <ConfirmDialog
                    trigger={<Trash2 size={18} aria-hidden />}
                    triggerLabel={`Remover ${member.name}`}
                    triggerClassName={`${iconButton} hover:bg-soft hover:text-onsoft`}
                    title="Remover acesso?"
                    message={`${member.name} deixa de entrar no sistema.`}
                    confirmLabel="Remover"
                    action={removeStaffAction.bind(null, member.id)}
                  />
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
