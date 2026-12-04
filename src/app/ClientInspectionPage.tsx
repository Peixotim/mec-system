import type { ReactNode } from "react";
import { ArrivalSummary, Differences } from "@/features/inspection";
import type { Inspection } from "@/shared/data/inspectionModel";
import { inspectionReport } from "@/shared/data/inspections";
import type { ClientOrder } from "@/shared/data/model";
import { formatDate } from "@/shared/lib/date";
import { EmptyState } from "@/shared/ui/EmptyState";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";

type Props = { back: string; car: string; order: ClientOrder; inspection: Inspection | null; children: ReactNode };

export function ClientInspectionPage({ back, car, order, inspection, children }: Props) {
  const report = inspection && inspectionReport(inspection);
  return (
    <NarrowPage back={{ href: back, label: "Serviço" }} kicker={car} title="Vistoria" description={<PlateTag plate={order.vehicle.plate} />}>
      {!report ? (
        <EmptyState title="Vistoria ainda não feita" description="A oficina ainda não registrou como o carro chegou." />
      ) : (
        <div className="grid gap-4">
          {report.acceptance && (
            <p role="status" className="rounded-xl bg-surface p-5 font-bold shadow-card">
              Vistoria aceita em {formatDate(report.acceptance.at)}.
            </p>
          )}
          {report.deliveredAt && (
            <p className="rounded-xl bg-surface p-5 font-bold shadow-card">Carro entregue em {formatDate(report.deliveredAt)}.</p>
          )}
          <Differences inspection={report} />
          <ArrivalSummary inspection={report} mileageKm={order.mileageKm} />
          {children}
        </div>
      )}
    </NarrowPage>
  );
}
