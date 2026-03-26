import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TalP - Gerador e Correção de Provas",
  description: "Sistema para criar questões, gerar provas individualizadas, importar respostas e corrigir via CSV."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}

