import { useState, useEffect } from 'react';
import { Card, Badge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { Clock, Download, Filter } from 'lucide-react';

export default function AdminIncidents() {
  const { token } = useAuth();
  const [incidents, setIncidents] = useState([]);

  const [isExporting, setIsExporting] = useState(false);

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

    if (token) {
      loadIncidents();
    }
  }, [token]);

  const exportReport = () => {
    setIsExporting(true);
    const rows = [
      ['Date', 'Tracking Code', 'Severity', 'Location', 'Status'],
      ...incidents.map((incident) => [
        incident.createdAt ? new Date(incident.createdAt).toLocaleString() : '',
        incident.incidentId || incident.id || '',
        incident.severity || '',
        Array.isArray(incident.location?.coordinates)
          ? `${incident.location.coordinates[1]}, ${incident.location.coordinates[0]}`
          : '',
        incident.status || ''
      ])
    ];

    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'resqai-incidents.csv';
    link.click();
    URL.revokeObjectURL(url);
    setTimeout(() => setIsExporting(false), 400);
  };

  return (
    <div className="max-w-7xl mx-auto py-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Incident Reports</h1>
          <p className="text-gray-400 mt-1">Review historical events and filter by severity.</p>
        </div>
        
        <div className="flex gap-4">
          <button className="flex items-center gap-2 bg-[#111827] border border-gray-700 hover:border-gray-500 text-gray-300 px-4 py-2 rounded-xl transition text-sm font-bold">
            <Filter size={16}/> Filter
          </button>
          <button 
            onClick={exportReport}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl transition shadow-lg text-sm font-bold"
          >
            {isExporting ? <span className="animate-spin inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></span> : <Download size={16}/>}
            {isExporting ? 'Generating...' : 'Export CSV'}
          </button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#0B0F1A] text-gray-500 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="p-5 border-b border-gray-800">Date</th>
                <th className="p-5 border-b border-gray-800">Tracking Code</th>
                <th className="p-5 border-b border-gray-800">Severity</th>
                <th className="p-5 border-b border-gray-800">Location</th>
                <th className="p-5 border-b border-gray-800">Response Time</th>
                <th className="p-5 border-b border-gray-800">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {incidents.map(inc => (
                <tr key={inc.id || inc._id} className="hover:bg-gray-800/20 transition cursor-pointer">
                  <td className="p-5 text-sm text-white font-medium">{inc.createdAt ? new Date(inc.createdAt).toLocaleDateString() : '--'}</td>
                  <td className="p-5 font-mono text-xs text-gray-400">#{inc.incidentId || inc.id}</td>
                  <td className="p-5"><Badge status={inc.severity || 'P2'} /></td>
                  <td className="p-5 text-sm text-gray-300">
                    {Array.isArray(inc.location?.coordinates)
                      ? `${inc.location.coordinates[1].toFixed(4)}, ${inc.location.coordinates[0].toFixed(4)}`
                      : 'N/A'}
                  </td>
                  <td className="p-5 text-sm font-mono text-gray-400">{inc.createdAt ? new Date(inc.createdAt).toLocaleTimeString() : '--'}</td>
                  <td className="p-5"><span className="text-xs font-bold text-gray-400 uppercase">{inc.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
