import { useState, useEffect } from 'react';
import { Card, Badge } from '../../components/ui';
import { useAuth } from '@/context/AuthContext';
import { Activity, Clock, ShieldAlert, Download } from 'lucide-react';
import { Filter } from 'lucide-react'; // Placeholder usage

export default function AdminIncidents() {
  const [incidents, setIncidents] = useState([
     { id: '1a2b3c', date: new Date().toLocaleDateString(), severity: 'P1', location: 'Downtown', timeToDispatch: '1m 12s', status: 'resolved' },
     { id: '4d5e6f', date: new Date(Date.now() - 86400000).toLocaleDateString(), severity: 'P2', location: 'North Wing', timeToDispatch: '4m 05s', status: 'resolved' },
     { id: '7g8h9i', date: new Date(Date.now() - 172800000).toLocaleDateString(), severity: 'P3', location: 'Campus A', timeToDispatch: '12m 40s', status: 'closed' },
  ]);

  const [isExporting, setIsExporting] = useState(false);

  const exportReport = () => {
     setIsExporting(true);
     setTimeout(() => setIsExporting(false), 2000); // Simulate export
  };

  return (
    <div className="max-w-7xl mx-auto py-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Incident Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Review historical events and filter by severity.</p>
        </div>
        
        <div className="flex gap-4">
          <button className="flex items-center gap-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 hover:border-gray-500 text-gray-300 px-4 py-2 rounded-xl transition text-sm font-bold">
            <Filter size={16}/> Filter
          </button>
          <button 
            onClick={exportReport}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-gray-900 dark:text-white px-5 py-2 rounded-xl transition shadow-lg text-sm font-bold"
          >
            {isExporting ? <span className="animate-spin inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></span> : <Download size={16}/>}
            {isExporting ? 'Generating...' : 'Export CSV'}
          </button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white dark:bg-[#0B0F1A] text-gray-500 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="p-5 border-b border-gray-200 dark:border-gray-800">Date</th>
                <th className="p-5 border-b border-gray-200 dark:border-gray-800">Tracking Code</th>
                <th className="p-5 border-b border-gray-200 dark:border-gray-800">Severity</th>
                <th className="p-5 border-b border-gray-200 dark:border-gray-800">Location</th>
                <th className="p-5 border-b border-gray-200 dark:border-gray-800">Response Time</th>
                <th className="p-5 border-b border-gray-200 dark:border-gray-800">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {incidents.map(inc => (
                <tr key={inc.id} className="hover:bg-gray-800/20 transition cursor-pointer">
                  <td className="p-5 text-sm text-gray-900 dark:text-white font-medium">{inc.date}</td>
                  <td className="p-5 font-mono text-xs text-gray-600 dark:text-gray-400">#{inc.id}</td>
                  <td className="p-5"><Badge status={inc.severity} /></td>
                  <td className="p-5 text-sm text-gray-300">{inc.location}</td>
                  <td className="p-5 text-sm font-mono text-gray-600 dark:text-gray-400">{inc.timeToDispatch}</td>
                  <td className="p-5"><span className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">{inc.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
