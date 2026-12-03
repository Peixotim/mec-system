import type { NextConfig } from "next";

// Addresses used before the routes moved to English, still printed in QR codes and saved in phones.
const movedRoutes = [
  ["/entrar", "/login"],
  ["/cliente/entrar", "/customer/login"],
  ["/painel", "/dashboard"],
  ["/os/:token", "/track/:token"],
  ["/os/:token/orcamento", "/track/:token/quote"],
];

const nextConfig: NextConfig = {
  redirects: async () => movedRoutes.map(([source, destination]) => ({ source, destination, permanent: true })),
};

export default nextConfig;
