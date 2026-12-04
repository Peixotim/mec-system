import type { ReactNode } from "react";
import { ArrivalSummary, Differences } from "@/features/inspection";
import type { ClientOrder } from "@/shared/data/clientView";
import { formatDate } from "@/shared/lib/date";
import { EmptyState } from "@/shared/ui/EmptyState";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";

type Props = { back: string; car: string; order: ClientOrder; children: ReactNode };

export function ClientInspectionPage({ back, car, order, children }: Props) {
  const { inspection } = order;
  return (
    <NarrowPage back={{ href: back, label: "Serviço" }} kicker={car} title="Vistoria" description={<PlateTag plate={order.vehicle.plate} />}>
      {!inspection ? (
        <EmptyState title="Vistoria ainda não feita" description="A oficina ainda não registrou como o carro chegou." />
      ) : (
        <div className="grid gap-4">
          {inspection.acceptance && (
            <p role="status" className="rounded-xl bg-surface p-5 font-bold shadow-card">
              Vistoria aceita em {formatDate(inspection.acceptance.at)}.
            </p>
          )}
          {inspection.deliveredAt && (
            <p className="rounded-xl bg-surface p-5 font-bold shadow-card">Carro entregue em {formatDate(inspection.deliveredAt)}.</p>
          )}
          <Differences inspection={inspection} />
          <ArrivalSummary inspection={inspection} mileageKm={order.mileageKm} />
          {children}
        </div>
      )}
    </NarrowPage>
  );
}
