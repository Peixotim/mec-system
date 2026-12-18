"use client";

import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import type { InspectionAnswer } from "@/shared/data/inspectionModel";
import { progressOf } from "@/shared/data/inspections";
import type { ClientOrder } from "@/shared/data/model";
import { ConfirmForm, InspectionLink } from "@/features/inspection";
import { ClientOrderView } from "@/features/orders";
import { ClientQuote, QuoteIntro } from "@/features/quotes";
import { ClientInspectionPage } from "@/app/ClientInspectionPage";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { NarrowPage } from "@/shared/ui/NarrowPage";
import { PlateTag } from "@/shared/ui/PlateTag";
import { NarrowSkeleton } from "@/shared/ui/Skeletons";

export function PublicOrderScreen({ token, view }: { token: string; view: "order" | "quote" | "inspection" }) {
  const path = `/track/${encodeURIComponent(token)}`;
  const found = useResource<ClientOrder>(path);
  const answer = useResource<InspectionAnswer>(`${path}/inspection`);
  const waiting = pending(<NarrowSkeleton />, found, answer);
  if (waiting) return waiting;
  const order = found.data!;
  const car = `${order.vehicle.brand} ${order.vehicle.model}`;
  const { inspection } = answer.data!;
  const delivered = !!inspection?.delivery?.deliveredAt;
  if (view === "inspection") {
    return (
      <ClientInspectionPage back={`/track/${token}`} car={car} order={order} inspection={inspection}>
        {inspection && !inspection.acceptance && !delivered && <ConfirmForm access={{ token }} revision={inspection.revision} />}
      </ClientInspectionPage>
    );
  }

  return view === "quote" ? (
    <NarrowPage back={{ href: `/track/${token}`, label: "Serviço" }} kicker={`OS ${formatOrderNumber(order.number)}`} title="Orçamento" description={<QuoteIntro order={order} />}>
      <ClientQuote order={order} access={{ token }} />
    </NarrowPage>
  ) : (
    <NarrowPage
      kicker={`Ordem de serviço ${formatOrderNumber(order.number)}`}
      title={order.status === "finished" ? `Seu ${car} está pronto` : car}
      description={<PlateTag plate={order.vehicle.plate} />}
    >
      {inspection && (
        <InspectionLink
          href={`/track/${token}/inspection`}
          progress={progressOf(inspection)}
          finished={order.status === "finished"}
        />
      )}
      <ClientOrderView order={order} quoteHref={`/track/${token}/quote`} />
    </NarrowPage>
  );
}
