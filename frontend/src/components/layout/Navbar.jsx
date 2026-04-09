import { useAuth } from '../../context/AuthContext';
import { LogOut, Bell, Moon, Sun, Wifi, WifiOff, Users, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { user, isOnline, isSocketConnected, socket, theme, toggleTheme } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [sysStats, setSysStats] = useState({ users: 0, active: 0 });

  useEffect(() => {
    if (!socket) return;
    
    socket.on('incident_updated_global', (data) => {
      setNotifications(p => [{ id: Date.now(), msg: `Incident #${data.id.substring(0,6)} updated to ${data.status}` }, ...p]);
    });
    socket.on('system_status', (data) => setSysStats(prev => ({ ...prev, ...data })));

    return () => {
      socket.off('incident_updated_global');
      socket.off('system_status');
    };
  }, [socket]);

  return (
    <nav className="h-16 bg-[#111827] border-b border-gray-800 flex items-center justify-between px-6 sticky top-0 z-40 lg:justify-end">
      
      {/* Mobile Branding */}
      <div className="flex items-center gap-2 lg:hidden">
        <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center font-black text-white shadow-lg">R</div>
        <span className="text-xl font-bold text-white tracking-widest uppercase">RESQAI</span>
      </div>

      <div className="flex items-center gap-6">
        {/* Real-time Status Panel (Desktop) */}
        <div className="hidden md:flex items-center gap-4 border-r border-gray-700 pr-6">
           <div className="flex items-center gap-2 text-xs text-gray-400">
             <Users size={14} className="text-blue-400" /> 
             {sysStats.users} Online
           </div>
           <div className="flex items-center gap-2 text-xs text-gray-400">
             <AlertCircle size={14} className="text-red-400" /> 
             System Health: <span className="text-green-400 font-bold ml-1">Optimal</span>
           </div>
        </div>

        {/* Theme Toggle */}
        <button onClick={toggleTheme} className="text-gray-400 hover:text-white transition">
           {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notification Bell */}
        <button className="text-gray-400 hover:text-white transition relative">
           <Bell size={20} />
           {notifications.length > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />}
        </button>

        {/* Connection Status */}
        {(!isOnline || !isSocketConnected) ? (
          <div className="flex items-center gap-2 text-xs text-red-400 bg-red-950/30 px-3 py-1 rounded-full border border-red-900/50">
            <WifiOff size={14} className="animate-pulse" /> Offline
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-green-400 bg-green-950/30 px-3 py-1 rounded-full border border-green-900/50">
            <Wifi size={14} /> Connected
          </div>
        )}
      </div>
    </nav>
  );
}
