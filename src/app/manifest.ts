import type { MetadataRoute } from "next";
import { shopDescription, shopName } from "@/shared/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${shopName} · Oficina mecânica`,
    short_name: shopName,
    description: shopDescription,
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#141416",
    theme_color: "#141416",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
