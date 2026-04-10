import { useAuth } from '@/context/AuthContext';
import { LogOut, Bell, Moon, Sun, Wifi, WifiOff } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { user, isOnline, isSocketConnected, socket, theme, toggleTheme } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState(typeof navigator !== 'undefined' && navigator.onLine ? "Connected" : "Connected");

  useEffect(() => {
    const updateStatus = () => {
      if (navigator.onLine) {
        setStatus("Connected");
      } else {
        setStatus("Offline");
      }
    };

    updateStatus();

    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);

    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  useEffect(() => {
    if (!socket) return;
    
    socket.on('incident_updated_global', (data) => {
      setNotifications(p => [{ id: Date.now(), msg: `Incident #${data.id.substring(0,6)} updated to ${data.status}` }, ...p]);
    });

    const handleConnect = () => setStatus("Connected");
    const handleDisconnect = () => setStatus("Offline");

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    return () => {
      socket.off('incident_updated_global');
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
    };
  }, [socket]);

  return (
    <nav className="h-16 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 transition-colors duration-200 flex items-center justify-between px-6 sticky top-0 z-40 lg:justify-end">
      
      {/* Mobile Branding */}
      <div className="flex items-center gap-2 lg:hidden">
        <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center font-black text-gray-900 dark:text-white shadow-lg">R</div>
        <span className="text-xl font-bold text-gray-900 dark:text-white tracking-widest uppercase">RESQAI</span>
      </div>

      <div className="flex items-center gap-6">
        {/* Theme Toggle */}
        <button onClick={toggleTheme} className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition">
           {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notification Bell */}
        <button className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition relative">
           <Bell size={20} />
           {notifications.length > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />}
        </button>

        {/* Connection Status */}
        <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 ${
          status === 'Connected' 
          ? 'bg-green-100 text-green-700 dark:bg-green-600 dark:text-gray-900 border border-green-200 dark:border-transparent' 
          : 'bg-red-100 text-red-700 dark:bg-red-600 dark:text-gray-900 border border-red-200 dark:border-transparent'
        }`}>
          {status === 'Connected' ? <Wifi size={14} /> : <WifiOff size={14} className="animate-pulse" />} 
          {status}
        </span>
      </div>
    </nav>
  );
}
