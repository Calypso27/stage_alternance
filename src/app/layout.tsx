import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Copilote Stage Data PACA | Data Général & e-Santé ISEN Toulon",
  description:
    "Copilote Haute Précision pour trouver un stage Data 4 mois (juin-septembre) + alternance en PACA (Toulon, Aix-Marseille, Nice/Sophia), avec axe Centres de Santé & Dispositifs Médicaux et Kaspr Bridge.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen antialiased selection:bg-cyan-500/30">
        {children}
      </body>
    </html>
  );
}
