import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Victim
import VictimDashboard from './pages/victim/VictimDashboard';
import VictimLive from './pages/victim/VictimLive';
import VictimReport from './pages/victim/VictimReport';
import VictimHistory from './pages/victim/VictimHistory';
import VictimProfile from './pages/victim/VictimProfile';

// Responder
import ResponderDashboard from './pages/responder/ResponderDashboard';
import ResponderMap from './pages/responder/ResponderMap';
import ResponderMission from './pages/responder/ResponderMission';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminIncidents from './pages/admin/AdminIncidents';
import AdminMap from './pages/admin/AdminMap';
import AdminResponders from './pages/admin/AdminResponders';

// Watch & Car
import WatchDashboard from './pages/watch/WatchDashboard';
import CarDashboard from './pages/car/CarDashboard';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <div className="min-h-screen bg-white text-black dark:bg-[#0B1220] dark:text-white font-sans selection:bg-blue-500/30 selection:text-blue-200 transition-colors duration-200">
            <Routes>
              {/* Redirect root to login explicitly as requested */}
              <Route path="/" element={<Navigate to="/auth/login" replace />} />
              
              <Route path="/home" element={<Home />} />
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/register" element={<Register />} />
              
              {/* Victim Routes */}
              <Route element={<ProtectedRoute allowedRoles={['victim', 'admin']}><MainLayout /></ProtectedRoute>}>
                <Route path="/victim/dashboard" element={<VictimDashboard />} />
                <Route path="/victim/live" element={<VictimLive />} />
                <Route path="/victim/report" element={<VictimReport />} />
                <Route path="/victim/history" element={<VictimHistory />} />
                <Route path="/victim/profile" element={<VictimProfile />} />
                <Route path="/victim" element={<Navigate to="/victim/dashboard" replace />} />
              </Route>
              
              {/* Responder Routes */}
              <Route element={<ProtectedRoute allowedRoles={['responder', 'admin']}><MainLayout /></ProtectedRoute>}>
                <Route path="/responder/alerts" element={<ResponderDashboard />} />
                <Route path="/responder/map" element={<ResponderMap />} />
                <Route path="/responder/mission/:id" element={<ResponderMission />} />
                <Route path="/responder/history" element={<Navigate to="/responder/alerts" replace />} />
                <Route path="/responder" element={<Navigate to="/responder/alerts" replace />} />
              </Route>
              
              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']}><MainLayout /></ProtectedRoute>}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/incidents" element={<AdminIncidents />} />
                <Route path="/admin/map" element={<AdminMap />} />
                <Route path="/admin/responders" element={<AdminResponders />} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              </Route>

              {/* Simulators */}
              <Route path="/watch/vitals" element={<ProtectedRoute allowedRoles={['victim', 'admin']}><WatchDashboard /></ProtectedRoute>} />
              <Route path="/watch" element={<Navigate to="/watch/vitals" replace />} />

              <Route path="/car/live/:incidentId" element={<ProtectedRoute allowedRoles={['victim', 'admin']}><CarDashboard /></ProtectedRoute>} />
              <Route path="/car" element={<Navigate to="/car/live/sim123" replace />} />
            </Routes>
          </div>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
