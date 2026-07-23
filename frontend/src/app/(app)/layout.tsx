import { AppHeader } from "../../components/AppHeader";
import { AuthGuard } from "../../components/AuthGuard";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <AppHeader />
      <main className="app-container flex-1 py-6 sm:py-8">{children}</main>
    </AuthGuard>
  );
}
