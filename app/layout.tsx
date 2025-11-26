import './globals.css';

export const metadata = {
  title: 'LR Empréstimos - Sistema de Gestão',
  description: 'Sistema de gestão para LR Empréstimos',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}