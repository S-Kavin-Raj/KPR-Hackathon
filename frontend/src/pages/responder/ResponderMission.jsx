import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, EmergencyButton, Badge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { MessageSquare, Send, Map as MapIcon, Users } from 'lucide-react';

export default function ResponderMission() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket, user, token } = useAuth();
  
  const [incident, setIncident] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [timeline, setTimeline] = useState([]);

  const [eta, setEta] = useState(8); // minutes remaining

  useEffect(() => {
    const loadIncident = async () => {
      const response = await fetch(`http://localhost:5000/api/incidents/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setIncident(data.incident);
        setTimeline((data.incident.timeline || []).map((item, index) => ({
          status: item.event,
          time: new Date(item.timestamp).toLocaleTimeString(),
          active: index === (data.incident.timeline || []).length - 1
        })));
      }
    };

    if (id) loadIncident().catch(() => setIncident(null));
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    
    // Auto decay ETA simulator
    const etaInt = setInterval(() => setEta(e => e > 1 ? e - 1 : 1), 60000);
    
    socket.emit('join_incident', id);
    socket.on('new_message', (data) => {
      if (data.incidentId === id) {
        setMessages(p => [...p, data.message]);
      }
    });
    
    return () => {
      clearInterval(etaInt);
      socket.off('new_message');
    };
  }, [socket, id]);

  const sendMessage = () => {
    if (!chatInput.trim() || !socket) return;
    socket.emit('send_message', { incidentId: id, senderId: user.id, senderRole: user.role, text: chatInput });
    setChatInput('');
  };

  const advanceTimeline = (idx) => {
    setTimeline(prev => prev.map((item, i) => {
       if (i === idx) return { ...item, active: true, time: new Date().toLocaleTimeString() };
       if (i < idx) return { ...item, active: false, time: item.time || new Date().toLocaleTimeString() };
       return { ...item, active: (i === idx) };
    }));
  };

  return (
    <div className="max-w-5xl mx-auto py-8 lg:flex gap-8">
      
      {/* Left Col: Mission Details & Timeline */}
      <div className="flex-1 mb-8 lg:mb-0">
         <button onClick={() => navigate('/responder/alerts')} className="text-blue-400 hover:text-blue-300 font-bold text-sm mb-6 flex items-center gap-2">
           ← Back to Alerts
         </button>
         
         <div className="flex justify-between items-end mb-8">
            <div>
                <h1 className="text-3xl font-black text-white tracking-tight">Mission #{(incident?.incidentId || id || '').substring(0, 6)}</h1>
              <div className="flex items-center gap-4 mt-2">
                  <Badge status={incident?.severity || 'P2'} />
                  <span className="flex items-center gap-1 text-sm text-gray-400"><Users size={14}/> {(incident?.responders || []).length} Responders Assigned</span>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">Live ETA</p>
              <p className="text-4xl font-black text-blue-500">{eta} min</p>
            </div>
         </div>

         {/* Timeline UI */}
         <Card className="p-6 mb-8 bg-[#0B0F1A] border-gray-800">
            <h3 className="text-lg font-bold text-white mb-6">Incident Timeline</h3>
            <div className="relative border-l border-gray-700 ml-4 space-y-6">
            {timeline.length === 0 && <p className="text-gray-500 text-sm">Timeline will appear once the incident is created.</p>}
            {timeline.map((item, idx) => (
                 <div key={idx} className="relative pl-6">
                    <div className={`absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full ${item.time && !item.active ? 'bg-blue-500' : item.active ? 'bg-green-400 shadow-[0_0_10px_#4ade80] animate-pulse' : 'bg-gray-700'}`}></div>
                    <div className="flex justify-between items-center group cursor-pointer" onClick={() => advanceTimeline(idx)}>
                      <span className={`font-bold uppercase text-sm ${item.active ? 'text-green-400' : item.time ? 'text-gray-300' : 'text-gray-600'}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-gray-500 font-mono">{item.time || '--:--'}</span>
                    </div>
                 </div>
               ))}
            </div>
         </Card>
      </div>

      {/* Right Col: Map Context & Chat */}
      <div className="w-full lg:w-96 flex flex-col gap-6">
         
         {/* Live Route Tracking simulation */}
         <Card className="p-4 bg-[#111827]">
           <div className="h-48 rounded-xl bg-[#0B0F1A] border border-gray-800 flex items-center justify-center mb-4 relative overflow-hidden">
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #3b82f6 2px, transparent 2px)', backgroundSize: '20px 20px'}}></div>
             <MapIcon className="w-12 h-12 text-gray-700" />
             <div className="absolute top-2 right-2 px-2 py-1 bg-blue-900/50 text-blue-400 text-[10px] rounded border border-blue-800">Route Calculated</div>
           </div>
           <EmergencyButton label="Mark On Scene" isPulsing={true} onClick={() => advanceTimeline(4)} />
         </Card>

         {/* Chat System */}
         <Card className="flex-1 min-h-[300px] flex flex-col border-gray-700">
           <div className="p-4 border-b border-gray-800 flex items-center gap-2">
             <MessageSquare size={18} className="text-gray-400" />
             <h3 className="font-bold text-white text-sm">Comms Channel</h3>
           </div>
           
           <div className="flex-1 p-4 overflow-y-auto space-y-4">
             {messages.length === 0 && <p className="text-gray-600 text-xs text-center">No comms history. Start chat.</p>}
             {messages.map((m, i) => (
               <div key={i} className={`flex flex-col ${m.senderId === user.id ? 'items-end' : 'items-start'}`}>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">{m.senderRole}</span>
                  <div className={`px-4 py-2 rounded-2xl max-w-[80%] text-sm ${m.senderId === user.id ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-800 text-gray-300 rounded-tl-none'}`}>
                    {m.text}
                  </div>
               </div>
             ))}
           </div>
           
           <div className="p-4 border-t border-gray-800 bg-[#0B0F1A] flex gap-2">
             <input 
               value={chatInput} onChange={e => setChatInput(e.target.value)}
               onKeyDown={e => e.key === 'Enter' && sendMessage()}
               className="flex-1 bg-[#111827] border border-gray-700 rounded-xl px-4 text-sm text-white outline-none focus:border-blue-500"
               placeholder="Type a message..."
             />
             <button onClick={sendMessage} className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white hover:bg-blue-500 transition">
               <Send size={16} />
             </button>
           </div>
         </Card>

      </div>
    </div>
  );
}
