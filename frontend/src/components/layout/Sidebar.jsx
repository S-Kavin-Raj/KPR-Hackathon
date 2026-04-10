import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, Activity, AlertTriangle, Clock, User as UserIcon, 
  Map as MapIcon, ShieldAlert, LogOut, Radio, Car, Watch, CheckCircle2, TrendingUp
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  const getLinksForRole = () => {
    if (!user) return [];
    
    if (user.role === 'victim') {
      return [
        { path: '/victim/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/victim/live', icon: Activity, label: 'Live Detect' },
        { path: '/victim/report', icon: AlertTriangle, label: 'Manual SOS' },
        { path: '/victim/history', icon: Clock, label: 'History' },
        { path: '/victim/profile', icon: UserIcon, label: 'Profile' },
      ];
    } else if (user.role === 'responder') {
      return [
        { path: '/responder/alerts', icon: AlertTriangle, label: 'Active Alerts' },
        { path: '/responder/map', icon: MapIcon, label: 'Live Map' },
        { path: '/responder/history', icon: Clock, label: 'History' },
      ];
    } else if (user.role === 'admin') {
      return [
        { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Command Center' },
        { path: '/admin/map', icon: MapIcon, label: 'Live Operations' },
        { path: '/admin/incidents', icon: ShieldAlert, label: 'All Incidents' },
        { path: '/admin/responders', icon: Radio, label: 'Responders' },
      ];
    }
    return [];
  };

  const links = getLinksForRole();

  return (
    <aside className="w-64 bg-gray-50 dark:bg-[#0B0F1A] border-r border-gray-200 dark:border-gray-800 transition-colors duration-200 flex-col justify-between hidden lg:flex h-screen sticky top-0">
      <div>
        <div className="h-16 flex items-center justify-center border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-orange-500 rounded flex items-center justify-center font-black text-gray-900 dark:text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]">R</div>
             <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400 tracking-wider">RESQAI</span>
          </div>
        </div>

        <nav className="p-4 space-y-2 mt-4">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 ml-3">Menu</p>
          {links.map((link) => (
            <NavLink 
              key={link.path} 
              to={link.path}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition font-medium ${
                  isActive 
                  ? 'bg-blue-100 text-blue-600 dark:bg-blue-600/10 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20' 
                  : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white'
                }`
              }
            >
              <link.icon size={20} />
              {link.label}
            </NavLink>
          ))}

          {/* Dev Mode Links for easy navigation in prototype */}
          <div className="mt-8">
             <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-4 ml-3">Simulators (Dev)</p>
             <NavLink to="/car" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition"><Car size={16}/> Car Screen</NavLink>
             <NavLink to="/watch" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition"><Watch size={16}/> Watch UI</NavLink>
          </div>
        </nav>
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
         <div className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-900 rounded-xl mb-4 border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none">
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-gray-900 dark:text-white font-bold">
               {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
               <p className="text-sm font-bold text-gray-900 dark:text-white">{user?.name || 'User'}</p>
               <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role || 'Guest'}</p>
            </div>
         </div>
         <button 
           onClick={handleLogout}
           className="w-full flex items-center justify-center gap-2 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition font-semibold"
         >
           <LogOut size={18} /> Logout
         </button>
      </div>
    </aside>
  );
}
