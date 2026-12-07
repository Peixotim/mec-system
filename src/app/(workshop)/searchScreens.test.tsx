import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { expect, test, vi } from "vitest";
import { CustomersScreen } from "./customers/CustomersScreen";
import { InspectionsScreen } from "./inspections/InspectionsScreen";
import { NewOrderScreen } from "./orders/new/NewOrderScreen";
import { OrdersScreen } from "./orders/OrdersScreen";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), notFound: vi.fn() }));
vi.mock("next/form", () => ({ default: (props: ComponentProps<"form"> & { action: string }) => <form {...props} /> }));
// Nothing has arrived yet.
vi.mock("@/shared/api/resource", () => ({ useResource: () => ({}), refreshResources: vi.fn(), change: vi.fn() }));
vi.mock("@/shared/auth/session", () => ({ useCan: () => true }));
vi.mock("@/shared/auth/Allowed", () => ({ Allowed: ({ children }: ComponentProps<"div">) => children }));

const screens = {
  customers: <CustomersScreen search="ana" />,
  orders: <OrdersScreen search="ana" status="" view="cards" />,
  inspections: <InspectionsScreen search="ana" stage="" />,
  "new order": <NewOrderScreen plate="" search="ana" customerId="" fresh={false} />,
};

test.each(Object.entries(screens))("the %s search stays usable while the results load", (_, element) => {
  render(element);

  expect(screen.getByRole("searchbox")).toHaveValue("ana");
  expect(screen.getByRole("status")).toHaveTextContent("Carregando");
});
