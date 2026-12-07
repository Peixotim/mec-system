"use client";

import { Trash2 } from "lucide-react";
import { TrashedOrderRow } from "@/features/orders";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { Allowed } from "@/shared/auth/Allowed";
import type { TrashedOrder } from "@/shared/data/model";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/PageHeader";
import { PageSkeleton } from "@/shared/ui/Skeletons";

export function TrashScreen() {
  return (
    <Allowed permission="order.delete">
      <Trash />
    </Allowed>
  );
}

function Trash() {
  const trash = useResource<TrashedOrder[]>("/orders/trash");
  const waiting = pending(<PageSkeleton layout="rows" />, trash);
  if (waiting) return waiting;
  const orders = trash.data!;

  return (
    <>
      <PageHeader
        back={{ href: "/orders", label: "Ordens" }}
        kicker={`${orders.length} ${orders.length === 1 ? "ordem removida" : "ordens removidas"}`}
        title="Lixeira"
        description="Restaure uma ordem ou apague de vez. Uma ordem restaurada volta ao faturamento."
      />
      {orders.length ? (
        <ul className="grid gap-3 lg:grid-cols-2">
          {orders.map((order) => (
            <TrashedOrderRow key={order.id} order={order} />
          ))}
        </ul>
      ) : (
        <EmptyState icon={Trash2} title="Nenhuma ordem na lixeira" description="As ordens removidas aparecem aqui." />
      )}
    </>
  );
}
