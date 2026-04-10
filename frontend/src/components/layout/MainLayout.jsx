import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '@/context/AuthContext';
import { WifiOff } from 'lucide-react';

export default function MainLayout() {
  const { isOnline } = useAuth();

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900 dark:bg-[#0B0F1A] dark:text-white overflow-hidden transition-colors duration-200">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Navbar />
        
        {/* Offline Banner for Desktop (Navbar handles mobile) */}
        {!isOnline && (
          <div className="hidden lg:flex bg-red-950/80 border-b border-red-900 px-6 py-2 items-center justify-center gap-2 text-red-400 text-sm font-medium backdrop-blur-sm z-50">
            <WifiOff size={16} className="animate-pulse" /> 
            Offline mode active
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-[#0B0F1A] transition-colors duration-200 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
