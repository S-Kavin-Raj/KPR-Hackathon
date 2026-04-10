import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { io } from 'socket.io-client';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card } from '../../components/ui';
import { MapPin, Activity } from 'lucide-react';

// Required for Leaflet default icon bug
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Heatmap intensity simulation data generator
const generateHeatmapMocks = (baseLat, baseLng) => {
  const points = [];
  for (let i = 0; i < 40; i++) {
    points.push({
      lat: baseLat + (Math.random() - 0.5) * 0.1,
      lng: baseLng + (Math.random() - 0.5) * 0.1,
      intensity: Math.random() > 0.7 ? '#ef4444' : Math.random() > 0.4 ? '#eab308' : '#3b82f6'
    });
  }
  return points;
};

export default function AdminMap() {
  const { token } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [mapCenter] = useState([34.0522, -118.2437]); // Default LA
  const [heatmap] = useState(generateHeatmapMocks(34.0522, -118.2437));

  useEffect(() => {
    const socket = io('http://localhost:5000', { auth: { token } });
    
    // Listen for live incidents to dot the map
    socket.on('new_incident', (data) => {
      setIncidents(prev => [...prev, data]);
    });
    
    return () => socket.disconnect();
  }, [token]);

  return (
    <div className="w-full h-full p-4 flex flex-col">
      <header className="mb-4 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Geospatial Command</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Live fleet radar & historical risk heatmap mapping.</p>
        </div>
        <div className="flex gap-2">
           <div className="flex items-center gap-2 px-3 py-1 bg-white dark:bg-[#111827] border border-red-900/50 rounded-full text-xs font-bold text-red-500">
              <div className="w-2 h-2 rounded-full bg-red-500"></div> High Impact Risk Vector
           </div>
        </div>
      </header>

      <Card className="flex-1 min-h-[500px] rounded-xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border-gray-200 dark:border-gray-800 relative z-0">
         <div className="absolute top-4 left-4 z-[400] bg-white dark:bg-[#111827]/90 backdrop-blur border border-gray-200 dark:border-gray-700 p-4 rounded-xl shadow-2xl pointer-events-none">
            <h3 className="text-gray-900 dark:text-white font-bold text-sm mb-2 flex items-center gap-2"><MapPin size={16}/> Regional Overlay</h3>
            <div className="flex flex-col gap-2 text-xs font-mono">
               <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500/80"></div> Extreme Risk Volume</div>
               <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-yellow-500/80"></div> Moderate Incident Cluster</div>
               <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500/80"></div> Routine Dispatch Zones</div>
               <div className="h-px w-full bg-gray-700 my-1"></div>
               <div className="flex items-center gap-2"><MapPin size={12} className="text-green-500 animate-bounce"/> Live P1 SOS Dispatches</div>
            </div>
         </div>

         <MapContainer center={mapCenter} zoom={11} className="w-full h-full" zoomControl={false}>
            {/* Dark Map Tiles optimized for Command Center */}
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            
            {/* Render Heatmap Nodes */}
            {heatmap.map((pt, i) => (
              <CircleMarker 
                 key={i} center={[pt.lat, pt.lng]} radius={15} 
                 pathOptions={{ color: 'transparent', fillColor: pt.intensity, fillOpacity: 0.15 }} 
              />
            ))}
            {/* Render Inner Heatmap Core */}
            {heatmap.map((pt, i) => (
              <CircleMarker 
                 key={`core-${i}`} center={[pt.lat, pt.lng]} radius={5} 
                 pathOptions={{ color: 'transparent', fillColor: pt.intensity, fillOpacity: 0.4 }} 
              />
            ))}

            {/* Render Active Live Incidents */}
            {incidents.map((inc, i) => (
              inc.location?.coordinates && (
                <Marker key={i} position={[inc.location.coordinates[1], inc.location.coordinates[0]]}>
                  <Popup className="custom-popup">
                     <div className="font-bold text-red-500 text-sm">P1 Critical Traumatic Event</div>
                     <div className="text-gray-500 text-xs">Tracking ID: {inc.incidentId}</div>
                  </Popup>
                </Marker>
              )
            ))}
         </MapContainer>
      </Card>
    </div>
  );
}
