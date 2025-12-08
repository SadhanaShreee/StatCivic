import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ComplaintsProvider } from "@/contexts/ComplaintsContext";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import TrackComplaint from "./pages/TrackComplaint";
import NotFound from "./pages/NotFound";

// Citizen Components
import CitizenDashboard from "./components/citizen/CitizenDashboard";
import ComplaintForm from "./components/citizen/ComplaintForm";
import ComplaintDetail from "./components/citizen/ComplaintDetail";

// Admin Components
import StaffDashboard from "./components/staff/StaffDashboard";
import StaffComplaintDetail from "./components/staff/StaffComplaintDetail";

const queryClient = new QueryClient();

// Protected Route Component
const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  allowedRoles: ('citizen' | 'admin')[];
}> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/home" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/track" element={<TrackComplaint />} />
      
      {/* Citizen Routes */}
      <Route 
        path="/citizen/dashboard" 
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <CitizenDashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/citizen/new-complaint" 
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <ComplaintForm />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/citizen/complaint/:id" 
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <ComplaintDetail />
          </ProtectedRoute>
        } 
      />
      
      {/* Admin Routes */}
      <Route 
        path="/admin/dashboard" 
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <StaffDashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/complaint/:id" 
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <StaffComplaintDetail />
          </ProtectedRoute>
        } 
      />
      
      {/* Catch All */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <ComplaintsProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </TooltipProvider>
      </ComplaintsProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
