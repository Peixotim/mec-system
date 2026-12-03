import { toClientOrder } from "@/shared/data/clientView";
import { getOrder } from "@/shared/data/orders";
import { getVehicle } from "@/shared/data/vehicles";

export async function ownedOrder(customerId: string, orderId: string) {
  const order = await getOrder(orderId);
  const vehicle = order ? await getVehicle(order.vehicleId) : null;
  return order && vehicle?.customerId === customerId ? toClientOrder(order, vehicle) : null;
}
