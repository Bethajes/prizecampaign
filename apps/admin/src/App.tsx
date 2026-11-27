import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PageLoader } from "@/components/ui/Spinner";
import { useAdminAuth } from "@/store/auth.store";

const LoginPage        = lazy(() => import("@/pages/LoginPage"));
const OverviewPage     = lazy(() => import("@/pages/OverviewPage"));
const UsersPage        = lazy(() => import("@/pages/UsersPage"));
const UniversitiesPage = lazy(() => import("@/pages/UniversitiesPage"));
const CampaignsPage    = lazy(() => import("@/pages/CampaignsPage"));
const PaymentsPage     = lazy(() => import("@/pages/PaymentsPage"));
const ReportsPage      = lazy(() => import("@/pages/ReportsPage"));
const SystemPage       = lazy(() => import("@/pages/SystemPage"));
const VerificationsPage = lazy(() => import("@/pages/VerificationsPage"));
const WinnersAdminPage  = lazy(() => import("@/pages/WinnersPage"));
const AuditLogPage      = lazy(() => import("@/pages/AuditLogPage"));

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } });

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAdminAuth();
  const location = useLocation();
  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const initialize = useAdminAuth((s) => s.initialize);
  useEffect(() => { initialize(); }, [initialize]);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard"    element={<OverviewPage />} />
          <Route path="/users"        element={<UsersPage />} />
          <Route path="/verifications" element={<VerificationsPage />} />
          <Route path="/universities" element={<UniversitiesPage />} />
          <Route path="/campaigns"    element={<CampaignsPage />} />
          <Route path="/winners"      element={<WinnersAdminPage />} />
          <Route path="/payments"     element={<PaymentsPage />} />
          <Route path="/reports"      element={<ReportsPage />} />
          <Route path="/audit"        element={<AuditLogPage />} />
          <Route path="/settings"     element={<SystemPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
