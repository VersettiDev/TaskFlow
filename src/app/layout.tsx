import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaskFlow — Gerenciamento de Projetos e Produtividade",
  description:
    "Plataforma moderna de gerenciamento de projetos, tarefas, equipes e fluxos Kanban.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="bg-[#121316] text-[#eceef4] antialiased selection:bg-[#5566ff]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
