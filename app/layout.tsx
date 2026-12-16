import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const rugen = localFont({ src: "./fonts/rugen.woff", variable: "--font-rugen", display: "swap", weight: "400" });
const montserrat = localFont({ src: "./fonts/montserrat.woff2", variable: "--font-montserrat", display: "swap", weight: "100 900" });

const description =
  "Pusat kebugaran modern 24 jam dengan fasilitas lengkap, peralatan berstandar internasional, kelas beragam, dan pelatih profesional di 29 klub di Jawa, Bali, dan Lombok.";

// Vercel sets this to the production domain, custom domain included once one is attached.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "fitnessplusindonesia.co.id";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${host}`),
  title: "Fitness Plus Indonesia - Mega Gym 24 Jam",
  description,
  openGraph: { title: "Fitness Plus Indonesia - Mega Gym 24 Jam", description, images: ["/img/team.webp"], type: "website", locale: "id_ID" },
};

export const viewport: Viewport = { themeColor: "#0a0d12", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${rugen.variable} ${montserrat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
