import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Sora } from "next/font/google";
import { shopAddress, shopDescription, shopName, siteUrl } from "@/shared/config";
import { themeInitScript } from "@/shared/theme/theme";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${shopName} | Oficina mecânica em ${shopAddress.city}`, template: `%s | ${shopName}` },
  description: shopDescription,
  applicationName: shopName,
  openGraph: { type: "website", locale: "pt_BR", siteName: shopName },
  twitter: { card: "summary_large_image" },
  // Only the home page opts into search results; everything else is private or personal.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f4" },
    { media: "(prefers-color-scheme: dark)", color: "#141416" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${sora.variable}`} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
