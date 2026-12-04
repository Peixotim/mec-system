"use client";

import Link from "next/link";
import { ArrivalSummary, ChecklistForm, DamageMap, DeliveryForm, DeliverySignForm, Differences, IntakeSignForm, StepNav, ViewPhotos } from "@/features/inspection";
import { PrintButton } from "@/features/orders";
import { pending } from "@/shared/api/pending";
import { useResource } from "@/shared/api/resource";
import { useCan } from "@/shared/auth/session";
import type { InspectionAnswer } from "@/shared/data/inspectionModel";
import { inspectionReport } from "@/shared/data/inspections";
import type { OrderDetail } from "@/shared/data/model";
import { formatDate } from "@/shared/lib/date";
import { formatOrderNumber } from "@/shared/lib/orderNumber";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/PageHeader";
import { buttonClasses } from "@/shared/ui/buttonClasses";
import { PhotoFrame } from "@/shared/ui/PhotoFrame";
import { PlateTag } from "@/shared/ui/PlateTag";
import { Section } from "@/shared/ui/Section";
import { WorkshopSkeleton } from "@/shared/ui/Skeletons";

const card = "rounded-xl bg-surface p-5 shadow-card lg:p-7";
const arrivalSteps = ["Checklist", "Avarias", "Fotos", "Aceite"];
const departureSteps = ["Conferência", "Avarias novas", "Assinatura"];

function StepLinks({ step, total, hrefFor }: { step: number; total: number; hrefFor: (step: number) => string }) {
  return (
    <div className="flex gap-3">
      {step > 1 && (
        <Link href={hrefFor(step - 1)} className={`${buttonClasses("secondary", "lg")} flex-1`}>
          Voltar
        </Link>
      )}
      {step < total && (
        <Link href={hrefFor(step + 1)} className={`${buttonClasses("primary", "lg")} flex-1`}>
          Continuar
        </Link>
      )}
    </div>
  );
}

function Signed({ title, detail, signature }: { title: string; detail: string; signature: string | null }) {
  return (
    <section className={`${card} grid gap-3`}>
      <h2 className="font-display text-lg font-extrabold tracking-[-0.02em]">{title}</h2>
      <p>{detail}</p>
      {signature && (
        <div className="w-full max-w-sm">
          <PhotoFrame src={signature} alt={`Assinatura. ${detail}`} contain />
        </div>
      )}
    </section>
  );
}

export function InspectionScreen({ id, step }: { id: string; step: number }) {
  const path = `/orders/${encodeURIComponent(id)}`;
  const detail = useResource<OrderDetail>(path);
  const answer = useResource<InspectionAnswer>(`${path}/inspection`);
  const writes = useCan("inspection.write");
  const waiting = pending(<WorkshopSkeleton />, detail, answer);
  if (waiting) return waiting;
  const order = detail.data!;
  const { vehicle } = order;
  const { inspection } = answer.data!;
  const finished = order.status === "finished";
  const acceptance = inspection?.acceptance;
  const handover = inspection?.delivery?.deliveredAt ? inspection.delivery : null;
  const editsArrival = writes && !finished && !acceptance;
  const editsDeparture = writes && finished && !!inspection && !handover;
  const view = inspection && inspectionReport(inspection);
  const signatureAt = (route: string) => `/api${path}/inspection/${route}`;
  const editing = editsArrival || editsDeparture;
  const steps = editsArrival ? arrivalSteps : departureSteps;
  // Later steps open only once the first one is saved.
  const reachable = (editsArrival ? inspection : inspection?.delivery) ? steps.length : 1;
  const current = Math.min(Math.max(Math.trunc(step) || 1, 1), reachable);
  const hrefFor = (target: number) => `/orders/${order.id}/inspection?step=${target}`;

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 lg:max-w-4xl lg:gap-8">
      <PageHeader
        back={{ href: `/orders/${order.id}`, label: `OS ${formatOrderNumber(order.number)}` }}
        kicker={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
        title="Vistoria"
        description={<PlateTag plate={vehicle.plate} />}
        action={inspection && !editing && <PrintButton />}
      />
      {editing && (
        <>
          <StepNav steps={steps} current={current} reachable={reachable} hrefFor={hrefFor} />
          <p role="status" className="sr-only">
            Etapa {current} de {steps.length}: {steps[current - 1]}
          </p>
        </>
      )}
      <div className="grid gap-6">
        {editsArrival && current === 1 && (
          <Section title="Checklist de entrada">
            <div className={card}>
              <ChecklistForm orderId={order.id} inspection={inspection ?? undefined} mileageKm={order.mileageKm} />
            </div>
          </Section>
        )}
        {editsArrival && inspection && current === 2 && (
          <Section title="Avarias">
            <p className="text-muted">Toque na parte do carro que já chegou com marca.</p>
            <DamageMap orderId={order.id} inspection={inspection} stage="intake" />
          </Section>
        )}
        {editsArrival && inspection && current === 3 && (
          <Section title="Fotos">
            <ViewPhotos orderId={order.id} inspection={inspection} />
          </Section>
        )}
        {editsArrival && inspection && current === 4 && (
          <Section title="Aceite do cliente">
            <div className={`${card} grid gap-4`}>
              <IntakeSignForm orderId={order.id} revision={inspection.revision} />
              <p className="text-sm text-muted">
                O cliente também pode conferir e confirmar no próprio celular, pelo{" "}
                <Link href={`/track/${order.token}/inspection`} className="font-bold text-link underline">
                  link de acompanhamento
                </Link>
                .
              </p>
            </div>
          </Section>
        )}
        {editsDeparture && current === 1 && (
          <Section title="Conferência de entrega">
            <div className={card}>
              <DeliveryForm orderId={order.id} inspection={inspection} mileageKm={order.mileageKm} />
            </div>
          </Section>
        )}
        {editsDeparture && current === 2 && (
          <Section title="Avarias novas">
            <p className="text-muted">Anote aqui só o que não estava no carro quando ele chegou.</p>
            <DamageMap orderId={order.id} inspection={inspection} stage="delivery" />
          </Section>
        )}
        {editsDeparture && view && current === 3 && (
          <>
            <Differences inspection={view} />
            <Section title="Assinatura de quem recebe">
              <div className={card}>
                <DeliverySignForm orderId={order.id} />
              </div>
            </Section>
            <details className="grid gap-4">
              <summary className="press flex min-h-11 cursor-pointer items-center font-bold text-link">Ver como o carro chegou</summary>
              <ArrivalSummary inspection={view} mileageKm={order.mileageKm} />
            </details>
          </>
        )}
        {/* The first step moves forward with the button of its own form. */}
        {editing && current > 1 && <StepLinks step={current} total={steps.length} hrefFor={hrefFor} />}
        {!editing && !inspection && (
          <EmptyState title="Entrada sem vistoria" description={finished ? "Esta ordem foi concluída sem registrar como o carro chegou." : "A vistoria deste carro ainda não foi feita."} />
        )}
        {view && !editing && (
          <>
            {acceptance ? (
              <Signed
                title="Aceite da entrada"
                detail={`${acceptance.name}, ${acceptance.by === "signature" ? "assinatura no balcão" : "confirmação pelo link"}, em ${formatDate(acceptance.at)}.`}
                signature={acceptance.by === "signature" ? signatureAt("signature") : null}
              />
            ) : (
              <p className={`${card} font-bold`}>Entrada sem aceite do cliente.</p>
            )}
            {handover && <Signed title="Entrega do carro" detail={`Recebido por ${handover.receiverName} em ${formatDate(handover.deliveredAt!)}.`} signature={signatureAt("delivery/signature")} />}
            <Differences inspection={view} />
            <ArrivalSummary inspection={view} mileageKm={order.mileageKm} />
          </>
        )}
      </div>
    </div>
  );
}
