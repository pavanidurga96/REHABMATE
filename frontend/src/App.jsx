import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { PublicOnlyRoute } from "./components/auth/PublicOnlyRoute";
import { AuthProvider } from "./context/AuthContext";
import { ConnectedPatientDetailPage } from "./pages/ConnectedPatientDetailPage";
import { ExerciseDetailPage } from "./pages/ExerciseDetailPage";
import { ExerciseLibraryPage } from "./pages/ExerciseLibraryPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { PatientDashboardPage } from "./pages/PatientDashboardPage";
import { PendingVerificationPage } from "./pages/PendingVerificationPage";
import { PhysioDashboardPage } from "./pages/PhysioDashboardPage";
import { RegisterPage } from "./pages/RegisterPage";
import { UnauthorizedPage } from "./pages/UnauthorizedPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />
          <Route path="/pending-verification" element={<PendingVerificationPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route
            path="/patient"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/physio"
            element={
              <ProtectedRoute allowedRoles={["physiotherapist"]}>
                <PhysioDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/physio/patients/:patientId"
            element={
              <ProtectedRoute allowedRoles={["physiotherapist"]}>
                <ConnectedPatientDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exercises"
            element={
              <ProtectedRoute allowedRoles={["patient", "physiotherapist"]}>
                <ExerciseLibraryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exercises/:id"
            element={
              <ProtectedRoute allowedRoles={["patient", "physiotherapist"]}>
                <ExerciseDetailPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
