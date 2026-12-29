import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PhonoCopilot — Biomarcadores Digitais em Fonoaudiologia",
  description: "Plataforma clínica Human-in-the-Loop para análise quantitativa de fala e linguagem",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">{children}</body>
    </html>
  );
}
