import { Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "./components/AppShell.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { useAuth } from "./hooks/useAuth.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { CourtPage } from "./pages/CourtPage.jsx";
import { MarketPage } from "./pages/MarketPage.jsx";
import { ProfilePage } from "./pages/ProfilePage.jsx";
import { RoastPage } from "./pages/RoastPage.jsx";
import { WalletPage } from "./pages/WalletPage.jsx";

export function App() {
  const { token } = useAuth();

  return (
    <Routes>
      <Route path="/auth" element={token ? <Navigate to="/market" replace /> : <AuthPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/market" replace />} />
        <Route path="market" element={<MarketPage />} />
        <Route path="wallet" element={<WalletPage />} />
        <Route path="court" element={<CourtPage />} />
        <Route path="roast" element={<RoastPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to={token ? "/market" : "/auth"} replace />} />
    </Routes>
  );
}
