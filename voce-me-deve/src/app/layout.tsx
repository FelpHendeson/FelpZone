import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });

export const metadata: Metadata = {
  title: { default: "Você Me Deve", template: "%s · Você Me Deve" },
  description: "Anote o que um deve ao outro: dinheiro, favores, abraços e jantares.",
  appleWebApp: { capable: true, title: "Me Deve", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f25c54",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={nunito.variable}>
      <body>{children}</body>
    </html>
  );
}
