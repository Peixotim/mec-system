import { shopName } from "@/shared/config";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="font-display text-3xl font-bold">{shopName}</h1>
    </main>
  );
}
