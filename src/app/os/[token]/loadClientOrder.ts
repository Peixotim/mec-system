import { notFound } from "next/navigation";
import { toClientOrder } from "@/shared/data/clientView";
import { getOrderByToken } from "@/shared/data/orders";
import { getVehicle } from "@/shared/data/vehicles";

export async function loadClientOrder(token: string) {
  const order = await getOrderByToken(token);
  if (!order) notFound();
  return toClientOrder(order, (await getVehicle(order.vehicleId))!);
}
