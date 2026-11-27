import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageLoader } from "@/components/ui/Spinner";
import { useAuthStore } from "@/store/auth.store";
import { useAuthInit } from "@/hooks/useAuth";

const HomePage          = lazy(() => import("@/pages/HomePage"));
const CampaignDetail    = lazy(() => import("@/pages/CampaignDetailPage"));
const RegisterPage      = lazy(() => import("@/pages/RegisterPage"));
const LoginPage         = lazy(() => import("@/pages/LoginPage"));
const DashboardPage     = lazy(() => import("@/pages/DashboardPage"));
const WinnersPage       = lazy(() => import("@/pages/WinnersPage"));
const VerificationPage  = lazy(() => import("@/pages/VerificationPage"));
const PaymentPage       = lazy(() => import("@/pages/PaymentPage"));
const NotFoundPage      = lazy(() => import("@/pages/NotFoundPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
});

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const location = useLocation();
  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

function GuestRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  if (isLoading) return <PageLoader />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  useAuthInit();
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/"                          element={<HomePage />} />
          <Route path="/campaign/:slug"            element={<CampaignDetail />} />
          <Route path="/winners"                   element={<WinnersPage />} />
          <Route path="/login"                     element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register"                  element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route
            path="/dashboard"
            element={<ProtectedRoute><DashboardPage /></ProtectedRoute>}
          />
          <Route
            path="/verify"
            element={<ProtectedRoute><VerificationPage /></ProtectedRoute>}
          />
          <Route
            path="/payment"
            element={<ProtectedRoute><PaymentPage /></ProtectedRoute>}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
