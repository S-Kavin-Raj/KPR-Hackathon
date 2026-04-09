import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '../../context/AuthContext';
import { Wifi, WifiOff } from 'lucide-react';

export default function MainLayout({ allowedRoles }) {
  const { user, isOnline } = useAuth();
  const location = useLocation();
  const resolvedRole = user?.role || 'victim';

  if (!user) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(resolvedRole)) {
    // Redirect to default dashboard based on role
    if (resolvedRole === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (resolvedRole === 'responder') return <Navigate to="/responder/alerts" replace />;
    return <Navigate to="/victim/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen bg-[#0B0F1A] text-white overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Navbar />
        
        {/* Offline Banner for Desktop (Navbar handles mobile) */}
        {!isOnline && (
          <div className="hidden lg:flex bg-red-950/80 border-b border-red-900 px-6 py-2 items-center justify-center gap-2 text-red-400 text-sm font-medium backdrop-blur-sm z-50">
            <WifiOff size={16} className="animate-pulse" /> 
            You are currently offline. Incidents will be saved locally and synced when connected.
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[#0B0F1A] p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
