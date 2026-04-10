import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Card } from '../../components/ui';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

export default function ResponderMap() {
  return (
    <div className="h-full w-full py-4 flex flex-col">
      <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-6">Live Operations Map</h1>
      <Card className="flex-1 overflow-hidden relative">
        <MapContainer center={[37.7749, -122.4194]} zoom={13} className="h-full w-full z-10" style={{background: '#0B0F1A'}}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
        </MapContainer>
        {/* Overlay standard layout */}
        <div className="absolute top-4 right-4 z-[400] bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 p-4 rounded-xl shadow-xl max-w-xs">
           <h4 className="font-bold text-gray-900 dark:text-white mb-2 text-sm uppercase">Map Legend</h4>
           <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
             <div className="flex justify-between"><span>P1 Incidents</span> <span className="w-4 h-4 bg-red-500 rounded-full"></span></div>
             <div className="flex justify-between"><span>P2/P3 Incidents</span> <span className="w-4 h-4 bg-yellow-500 rounded-full"></span></div>
           </div>
        </div>
      </Card>
    </div>
  );
}
