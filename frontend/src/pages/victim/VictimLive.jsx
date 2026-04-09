import { useState, useEffect } from 'react';
import { Card } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { MessageSquare, Send, Activity, Navigation } from 'lucide-react';

export default function VictimLive() {
  const auth = useAuth() || {};
  const socket = auth.socket || null;
  const user = auth.user || { id: 'guest', role: 'victim' };
  const token = auth.token || '';
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [eta, setEta] = useState(8);
  const [incidentId, setIncidentId] = useState('');

  useEffect(() => {
    const loadActiveIncident = async () => {
      const response = await fetch('http://localhost:5000/api/incidents', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        const incidentList = Array.isArray(data) ? data : (data.incidents || []);
        const latest = incidentList[0];
        if (latest) {
          setIncidentId(latest.id || latest._id);
        }
      }
    };

    loadActiveIncident().catch(() => setIncidentId(''));
  }, []);

  useEffect(() => {
    if (!socket || !incidentId) return;
    
    const etaInt = setInterval(() => setEta(e => e > 1 ? e - 1 : 1), 60000);
    
    socket.emit('join_incident', incidentId);
    socket.on('new_message', (data) => {
      if (data.incidentId === incidentId) {
        setMessages(p => [...p, data.message]);
      }
    });
    
    return () => {
      clearInterval(etaInt);
      socket.off('new_message');
    };
  }, [socket, incidentId]);

  const sendMessage = () => {
    if (!chatInput.trim() || !socket) return;
    socket.emit('send_message', { incidentId, senderId: user.id, senderRole: user.role, text: chatInput });
    setChatInput('');
  };

  return (
    <div className="max-w-6xl mx-auto py-8">
      <h1 className="text-3xl font-black text-white tracking-tight mb-8">Live Rescue Operations</h1>
      {!incidentId && <p className="text-gray-500 mb-6">No active incident found yet. Once one is reported, the live view will attach automatically.</p>}
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 space-y-6">
           {/* Telemetry Panel */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 h-48 flex flex-col justify-center text-center">
                <h3 className="text-gray-400 font-bold tracking-wider mb-2 uppercase text-sm">IMU Sensor Data</h3>
                <p className="text-4xl font-mono text-green-400 mb-1">0.98 G</p>
                <p className="text-xs text-gray-500">Normal Calibration</p>
              </Card>
              <Card className="p-6 h-48 flex flex-col justify-center text-center">
                <h3 className="text-gray-400 font-bold tracking-wider mb-2 uppercase text-sm">Responder ETA</h3>
                <p className="text-5xl font-black text-blue-500 mb-1 leading-none">{eta} <span className="text-2xl text-blue-600 font-bold leading-none">min</span></p>
                <p className="text-xs text-blue-400 mt-2 font-bold animate-pulse">Ambulance A-04 Dispatching</p>
              </Card>
           </div>
           
           {/* Visual Vector Sim */}
           <Card className="p-6">
              <h3 className="text-gray-400 font-bold tracking-wider mb-4 uppercase text-sm flex items-center gap-2"><Navigation size={16}/> Live Map Tracker Overview</h3>
              <div className="h-64 rounded-xl bg-[#0B0F1A] border border-gray-800 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #4ade80 2px, transparent 2px)', backgroundSize: '30px 30px'}}></div>
                <div className="flex w-full px-12 items-center justify-between relative z-10">
                   <div className="flex flex-col items-center">
                     <div className="w-4 h-4 bg-red-500 rounded-full shadow-[0_0_10px_#ef4444] animate-ping absolute"></div>
                     <div className="w-4 h-4 bg-red-500 rounded-full relative z-10 border-2 border-white"></div>
                     <span className="text-xs text-red-500 font-bold mt-2">You</span>
                   </div>
                   
                   <div className="flex-1 h-1 bg-gray-800 mx-4 relative">
                      <div className="absolute top-0 left-0 h-full bg-blue-500" style={{width: `${(8-eta)*12.5}%`}}></div>
                   </div>

                   <div className="flex flex-col items-center">
                     <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center shadow-[0_0_15px_#3b82f6]">
                       <Activity size={14} className="text-white"/>
                     </div>
                     <span className="text-xs text-blue-500 font-bold mt-2 tracking-widest">A-04</span>
                   </div>
                </div>
              </div>
           </Card>
         </div>

         {/* Chat Component */}
         <Card className="h-[600px] flex flex-col border-gray-700">
           <div className="p-4 border-b border-gray-800 flex items-center gap-2">
             <MessageSquare size={18} className="text-gray-400" />
             <h3 className="font-bold text-white text-sm">Emergency Dispatch Comms</h3>
             <span className={`ml-auto w-2 h-2 rounded-full ${socket ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></span>
           </div>
           
           <div className="flex-1 p-4 overflow-y-auto space-y-4">
             {messages.length === 0 && <p className="text-gray-600 text-xs text-center mt-10">Waiting for responder communications...</p>}
             {messages.map((m, i) => (
               <div key={i} className={`flex flex-col ${m.senderId === user?.id ? 'items-end' : 'items-start'}`}>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">{m.senderRole}</span>
                  <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm shadow-md ${m.senderId === user?.id ? 'bg-gray-700 text-white rounded-tr-none' : 'bg-blue-600 text-white rounded-tl-none font-medium'}`}>
                    {m.text}
                  </div>
               </div>
             ))}
           </div>
           
           <div className="p-4 border-t border-gray-800 bg-[#0B0F1A] flex gap-2">
             <input 
               value={chatInput} onChange={e => setChatInput(e.target.value)}
               onKeyDown={e => e.key === 'Enter' && sendMessage()}
               className="flex-1 bg-[#111827] border border-gray-700 rounded-xl px-4 text-sm text-white outline-none focus:border-blue-500 placeholder-gray-600"
               placeholder="Need something? Type here..."
             />
             <button onClick={sendMessage} className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white hover:bg-blue-500 transition shadow-[0_0_10px_rgba(37,99,235,0.3)]">
               <Send size={16} />
             </button>
           </div>
         </Card>
      </div>
    </div>
  );
}
