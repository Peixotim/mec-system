import { WorkshopGate } from "./WorkshopGate";

export default function WorkshopLayout({ children }: LayoutProps<"/">) {
  return <WorkshopGate>{children}</WorkshopGate>;
}
