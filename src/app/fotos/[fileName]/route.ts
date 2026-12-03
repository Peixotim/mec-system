import { readPhoto } from "@/shared/data/photos";

export async function GET(_request: Request, { params }: RouteContext<"/fotos/[fileName]">) {
  const photo = await readPhoto((await params).fileName);
  if (!photo) return new Response(null, { status: 404 });

  return new Response(photo.bytes, {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
