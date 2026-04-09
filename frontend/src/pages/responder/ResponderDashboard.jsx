import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Badge, Card } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

export default function ResponderDashboard() {
  const [incidents, setIncidents] = useState([]);
  const navigate = useNavigate();
  const { token } = useAuth();

  useEffect(() => {
    const loadIncidents = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/incidents', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
          setIncidents(data.incidents || []);
        }
      } catch {
        setIncidents([]);
      }
    };

    if (token) loadIncidents();

    const socket = io('http://localhost:5000');
    socket.on('new_incident', (incident) => setIncidents(prev => [incident, ...prev]));
    socket.on('incident_updated', (updated) => {
      setIncidents(prev => prev.map(i => i.id === updated.id ? updated : i));
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div className="max-w-5xl mx-auto py-8">
      <h1 className="text-3xl font-black text-white tracking-tight mb-8">Active Alerts</h1>
      
      {incidents.length === 0 ? (
        <Card className="p-16 text-center border-dashed border-gray-600 bg-[#0B0F1A]">
          <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
             <div className="w-8 h-8 bg-green-400 rounded-full animate-ping" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No Active Incidents</h3>
          <p className="text-gray-500">All sectors are clear. Awaiting dispatch orders.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {incidents.map((inc) => (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={inc.id || inc._id}>
              <Card className="hover:border-blue-500 transition cursor-pointer overflow-hidden group">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <Badge status={inc.severity} />
                    <span className="text-gray-500 text-xs font-mono">{(new Date(inc.createdAt || Date.now())).toLocaleTimeString()}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Incident #{inc.incidentId || inc.id}</h3>
                  <div className="flex items-center gap-2 mt-4 text-xs">
                     <span className="px-2 py-1 bg-gray-800 text-gray-300 rounded border border-gray-700">Status: {inc.status}</span>
                     <span className="px-2 py-1 bg-gray-800 text-gray-300 rounded border border-gray-700">
                      {Array.isArray(inc.location?.coordinates)
                        ? `Lat: ${inc.location.coordinates[1].toFixed(4)}`
                        : 'Location: N/A'}
                     </span>
                  </div>
                </div>
                <div 
                  className="bg-blue-600/10 text-blue-400 p-4 border-t border-blue-600/20 text-center font-bold group-hover:bg-blue-600 group-hover:text-white transition"
                  onClick={() => navigate(`/responder/mission/${inc.id || inc._id}`)}
                >
                  REVIEW MISSION DETAILS
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
