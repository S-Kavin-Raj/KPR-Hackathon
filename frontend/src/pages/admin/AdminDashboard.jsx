import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { motion } from 'framer-motion';
import { Activity, Radio, AlertOctagon, TrendingUp, Clock } from 'lucide-react';
import { Card, Badge } from '../../components/ui';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const [incidents, setIncidents] = useState([]);
  const [responders, setResponders] = useState([]);
  const { token } = useAuth();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [incidentsResponse, respondersResponse] = await Promise.all([
          fetch('http://localhost:5000/api/incidents', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('http://localhost:5000/api/responders', { headers: { Authorization: `Bearer ${token}` } })
        ]);

        const incidentsData = await incidentsResponse.json();
        const respondersData = await respondersResponse.json();

        if (incidentsResponse.ok) setIncidents(incidentsData.incidents || []);
        if (respondersResponse.ok) setResponders(respondersData.responders || []);
      } catch {
        setIncidents([]);
        setResponders([]);
      }
    };

    if (token) loadData();

    const socket = io('http://localhost:5000');
    socket.on('new_incident', (incident) => setIncidents(prev => [incident, ...prev]));
    return () => socket.disconnect();
  }, [token]);

  const historyData = [
    { time: '08:00', P1: 2, P2: 5 },
    { time: '10:00', P1: 5, P2: 8 },
    { time: '12:00', P1: 3, P2: 12 },
    { time: '14:00', P1: 8, P2: 6 },
    { time: '16:00', P1: 4, P2: 9 },
  ];

  const pieData = [
    { name: 'Medical', value: 45 },
    { name: 'Vehicle', value: 35 },
    { name: 'Assault', value: 10 },
    { name: 'Other', value: 10 },
  ];
  const COLORS = ['#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6'];

  return (
    <div className="max-w-7xl mx-auto py-8">
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Command Center Analytics</h1>
          <p className="text-gray-400 mt-2">Live systemic oversight and fleet deployment</p>
        </div>
        <div className="flex bg-[#111827] rounded-full px-4 py-2 border border-blue-900 items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.2)]">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
          <span className="text-sm font-bold text-blue-400 tracking-wider uppercase">Live Connection</span>
        </div>
      </header>

      {/* Top Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Pending Incidents', value: incidents.filter(i=>i.status==='pending').length, icon: AlertOctagon, color: 'text-red-500', bg: 'bg-red-500/10' },
          { label: 'Avg Response Time', value: '4m 12s', icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'AI Auto-Detect Hit Rate', value: '94%', icon: Activity, color: 'text-purple-500', bg: 'bg-purple-500/10' },
          { label: 'Available Responders', value: responders.filter((responder) => responder.status === 'available').length, icon: Radio, color: 'text-green-500', bg: 'bg-green-500/10' }
        ].map((stat, i) => (
          <Card key={i} className="p-6 transition hover:-translate-y-1 hover:shadow-2xl">
             <div className="flex justify-between items-start mb-4">
               <div className={`p-3 rounded-xl ${stat.bg}`}>
                 <stat.icon className={`${stat.color} w-6 h-6`} />
               </div>
             </div>
             <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">{stat.label}</p>
             <p className="text-4xl font-black text-white mt-1">{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
         <Card className="p-6 lg:col-span-2">
           <h3 className="text-gray-400 font-bold tracking-wider mb-6 uppercase text-sm">Incident Volume (Today)</h3>
           <div className="h-64 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={historyData}>
                 <XAxis dataKey="time" stroke="#4b5563" fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis stroke="#4b5563" fontSize={12} tickLine={false} axisLine={false} />
                 <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                 <Area type="monotone" dataKey="P1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} strokeWidth={3} />
                 <Area type="monotone" dataKey="P2" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={3} />
               </AreaChart>
             </ResponsiveContainer>
           </div>
         </Card>
         
         <Card className="p-6">
           <h3 className="text-gray-400 font-bold tracking-wider mb-2 uppercase text-sm">Distribution by Type</h3>
           <div className="h-64 w-full flex items-center justify-center relative">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                   {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                 </Pie>
                 <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} itemStyle={{ color: '#fff' }} />
               </PieChart>
             </ResponsiveContainer>
             <div className="absolute text-center">
                <span className="text-3xl font-black text-white block leading-none">124</span>
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Total</span>
             </div>
           </div>
         </Card>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-800 bg-[#0B0F1A]">
          <h2 className="text-xl font-bold text-white mb-1">Live Incident Telemetry Feed</h2>
          <p className="text-xs text-gray-400">Updates arrive via secure WebSockets</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#111827] text-gray-500 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="p-5">ID / Fingerprint</th>
                <th className="p-5">Severity</th>
                <th className="p-5">Source</th>
                <th className="p-5">Status</th>
                <th className="p-5 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-sm">
              {incidents.length === 0 && (
                <tr><td colSpan="5" className="p-10 text-center text-gray-500 font-medium">No live telemetry currently streaming.</td></tr>
              )}
              {incidents.map(inc => (
                <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={inc.id || inc._id} className="hover:bg-gray-800/30 transition">
                  <td className="p-5 font-mono text-xs text-gray-300">{inc.fingerprint ? inc.fingerprint.substring(0,8) + '...' : 'manual-rep'}</td>
                  <td className="p-5"><Badge status={inc.severity || 'P2'} /></td>
                  <td className="p-5 font-medium text-gray-300">{inc.fingerprint ? 'AI Pipeline' : 'Manual User'}</td>
                  <td className="p-5"><span className="font-bold text-blue-400 uppercase tracking-wider">{inc.status}</span></td>
                  <td className="p-5 text-gray-500 text-right font-mono">{(new Date(inc.createdAt || Date.now())).toLocaleTimeString()}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
