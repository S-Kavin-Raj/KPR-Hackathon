import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertTriangle, Activity, XCircle, PhoneCall, Mic, Users, MapPin, FastForward, Unlock, TestTube, Crosshair, CheckCircle2 } from 'lucide-react';
import useDetection from '../../utils/useDetection';
import { Card, EmergencyButton, Badge } from '../../components/ui';

export default function VictimDashboard() {
  const { 
    isDetecting, startDetection, alertLevel, setAlertLevel, permissions, 
    requestPermissions, sensorData, chartData, demoMode, setDemoMode, 
    runStoryMode, demoStep, confidence, calibrateSensors, isCalibrating, resetSystem 
  } = useDetection();
  
  const [countdown, setCountdown] = useState(20);
  const [cancelWindow, setCancelWindow] = useState(30);
  const [contactsNotified, setContactsNotified] = useState(false);
  const [escalated, setEscalated] = useState(false);
  const audioContextRef = useRef(null);

  const speak = (msg) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(msg);
      utterance.rate = 1.0;
      utterance.pitch = 1.2;
      window.speechSynthesis.speak(utterance);
    }
  };

  const playSiren = () => {
    if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.5);
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1);
  };

  useEffect(() => {
    let timer, soundTimer;
    if (alertLevel === 'popup') {
      speak("Possible accident detected. Please respond.");
      if (navigator.vibrate) navigator.vibrate([500, 250, 500, 250, 500, 250]);
      soundTimer = setInterval(playSiren, 1500);
      
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setAlertLevel('triggered'); 
            return 20;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setCountdown(20);
    }
    return () => { clearInterval(timer); clearInterval(soundTimer); };
  }, [alertLevel, setAlertLevel]);

  useEffect(() => {
    let escalateTimer, timer;
    if (alertLevel === 'triggered') {
      speak("High trauma impact detected. Emergency responders have been dispatched.");
      setTimeout(() => setContactsNotified(true), 2000);
      if (navigator.vibrate) navigator.vibrate([1000, 500, 1000]);
      
      // Smart Alert Escalation Simulator
      escalateTimer = setTimeout(() => {
         setEscalated(true);
         speak("Escalating alert. Notifying secondary responder arrays.");
         if (navigator.vibrate) navigator.vibrate([300, 300, 300, 300]);
      }, 15000); // Escalate after 15s if imaginary responder hasn't accepted yet.

      timer = setInterval(() => {
        setCancelWindow((prev) => {
          if (prev <= 1) { clearInterval(timer); return 0; }
          return prev - 1;
        });
      }, 1000);
    } else {
      setContactsNotified(false);
      setEscalated(false);
      setCancelWindow(30);
    }
    return () => { clearInterval(timer); clearTimeout(escalateTimer); };
  }, [alertLevel]);

  const handleManualSOS = () => setAlertLevel('triggered');

  const getConfColor = (score) => {
    if (score > 85) return "text-red-500 border-red-500";
    if (score > 60) return "text-yellow-500 border-yellow-500";
    return "text-green-500 border-green-500";
  };

  const needsPermission = !demoMode && (permissions.gps === 'prompt' || permissions.motion === 'prompt' || permissions.gps === 'denied' || permissions.motion === 'denied');

  return (
    <div className={`max-w-4xl mx-auto py-8 transition-colors duration-500 ${alertLevel === 'popup' ? 'bg-red-950 px-4 rounded-xl shadow-[0_0_100px_rgba(220,38,38,0.3)]' : ''}`}>
      {alertLevel === 'popup' && <div className="fixed inset-0 bg-red-600/20 border-8 border-red-500 z-50 pointer-events-none animate-[pulse_1s_ease-in-out_infinite]"></div>}

      <header className="mb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Status Overview</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1 flex items-center gap-2">
             Multi-signal & Voice monitoring active 
             <button onClick={calibrateSensors} disabled={isCalibrating || alertLevel !== 'safe'} className="ml-2 px-2 py-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-xs text-gray-900 dark:text-white rounded transition flex items-center gap-1 disabled:opacity-50">
               <Crosshair size={10} className={isCalibrating ? 'animate-spin' : ''}/> {isCalibrating ? 'Calibrating...' : 'Calibrate Sensativity'}
             </button>
          </p>
        </div>
        
        <div className="flex items-center gap-4">
           {/* Global Demo Reset Hook for Safe Presentations */}
           {alertLevel !== 'safe' && (
              <button 
                onClick={() => { resetSystem(); window.speechSynthesis.cancel(); }}
                className="bg-red-500 hover:bg-red-400 text-gray-900 dark:text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg animate-pulse whitespace-nowrap"
              >
                Reset System
              </button>
           )}

           {/* Demo Toggle */}
           <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-full px-1 py-1 flex shadow-lg">
             <button onClick={() => setDemoMode(false)} className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${!demoMode ? 'bg-blue-600 text-gray-900 dark:text-white' : 'text-gray-500 hover:text-white'}`}>Live Feed</button>
             <button onClick={() => setDemoMode(true)} className={`px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1 ${demoMode ? 'bg-purple-600 text-gray-900 dark:text-white' : 'text-gray-500 hover:text-white'}`}><TestTube size={12}/> Story Mode</button>
           </div>
           <Badge status={(isDetecting || demoMode) ? 'P3' : 'resolved'} text={(isDetecting || demoMode) ? 'ACTIVE' : 'PAUSED'} />
        </div>
      </header>

      {needsPermission && alertLevel === 'safe' && (
        <Card className="p-6 border-yellow-500/50 bg-yellow-500/5 mb-8">
          <div className="flex items-start gap-4">
             <AlertTriangle className="w-8 h-8 text-yellow-500 flex-shrink-0" />
             <div>
               <h3 className="font-bold text-gray-900 dark:text-white mb-2">Location & Motion Required</h3>
               <p className="text-sm text-gray-300 mb-4">In strictly Real mode, RESQAI requires both GPS and Device Motion authorizations to autonomously detect crashes and geolocate you.</p>
               <button onClick={requestPermissions} className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 text-gray-900 dark:text-white px-4 py-2 rounded-lg font-bold text-sm transition">
                 <Unlock size={16} /> Enable Device Sensors
               </button>
             </div>
          </div>
        </Card>
      )}

      {/* Hardware Monitoring & Analytics Block */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8 mt-4">
        <Card className="p-4 bg-white dark:bg-[#0B0F1A] border-gray-200 dark:border-gray-800 lg:col-span-2 flex flex-col justify-between relative overflow-hidden">
          <h3 className="text-xs uppercase font-bold text-gray-500 tracking-widest mb-3 flex items-center justify-between">
            {demoMode ? 'Story Mode Telemetry' : 'Hardware Debug Panel'}
            <span className="flex items-center gap-1 text-[10px] text-green-400"><Activity size={12}/> LIVE 60HZ</span>
          </h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
             <div className="bg-white dark:bg-[#111827] p-3 rounded-lg border border-gray-200 dark:border-gray-700">
               <div className="text-[10px] text-gray-500 flex items-center gap-1 mb-1"><MapPin size={10}/> LAT</div>
               <div className="text-sm font-mono text-gray-900 dark:text-white">{typeof sensorData.lat === 'number' ? sensorData.lat.toFixed(5) : '--'}</div>
             </div>
             <div className="bg-white dark:bg-[#111827] p-3 rounded-lg border border-gray-200 dark:border-gray-700">
               <div className="text-[10px] text-gray-500 flex items-center gap-1 mb-1"><MapPin size={10}/> LNG</div>
               <div className="text-sm font-mono text-gray-900 dark:text-white">{typeof sensorData.lng === 'number' ? sensorData.lng.toFixed(5) : '--'}</div>
             </div>
             <div className="bg-white dark:bg-[#111827] p-3 rounded-lg border border-gray-200 dark:border-gray-700">
               <div className="text-[10px] text-gray-500 flex items-center gap-1 mb-1"><FastForward size={10}/> VELOCITY</div>
               <div className="text-sm font-mono text-blue-400">{typeof sensorData.speed === 'number' ? `${sensorData.speed.toFixed(1)} m/s` : '0 m/s'}</div>
             </div>
             <div className={`bg-white dark:bg-[#111827] p-3 rounded-lg border transition-colors ${sensorData.accel.mag > 20 ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'}`}>
               <div className="text-[10px] text-gray-500 flex items-center gap-1 mb-1"><Activity size={10}/> G-FORCE</div>
               <div className="text-sm font-mono text-red-400">{sensorData.accel.mag} m/s²</div>
             </div>
          </div>
          
          <div className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest mt-auto flex items-center justify-between">
             Crash Confidence Index
             <div className={`px-2 py-1 rounded bg-white dark:bg-[#111827] font-black border ${getConfColor(confidence)}`}>{confidence}%</div>
          </div>
        </Card>

        {/* Live Vector Charts */}
        <Card className="p-4 bg-white dark:bg-[#0B0F1A] border-gray-200 dark:border-gray-800 lg:col-span-3 flex flex-col pt-0 h-[250px]">
           <h3 className="text-xs uppercase font-bold text-gray-500 tracking-widest mb-1 mt-4">Kinetic Energy Stream</h3>
           <div className="flex-1 w-full min-h-[160px] h-full relative">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData}>
                 <defs>
                   <linearGradient id="colorMag" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                     <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <Tooltip contentStyle={{backgroundColor: '#111827', borderColor: '#374151', fontSize: '12px'}} itemStyle={{color: '#fff'}} />
                 <Area type="monotone" dataKey="accel" stroke="#ef4444" fillOpacity={1} fill="url(#colorMag)" strokeWidth={2} isAnimationActive={false} />
                 <Area type="monotone" dataKey="speed" stroke="#3b82f6" fillOpacity={0.1} fill="#3b82f6" strokeWidth={2} isAnimationActive={false} />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </Card>
      </div>

      <AnimatePresence mode="wait">
        {alertLevel === 'safe' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            
            {demoMode && (
               <Card className="p-6 mb-6 bg-gradient-to-r from-purple-900/30 to-indigo-900/30 border-purple-500/30 shadow-[0_0_20px_rgba(147,51,234,0.1)]">
                 <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                   <div className="flex-1">
                     <h3 className="font-bold text-purple-400 mb-4 flex items-center gap-2"><TestTube size={18}/> Guided Feature Story Mode</h3>
                     <div className="flex gap-4">
                       <div className={`flex-1 p-3 rounded-lg border ${demoStep >= 1 ? 'border-blue-500 bg-blue-500/10' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111827]'}`}>
                         <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Step 1</div>
                         <div className={`text-sm font-bold ${demoStep >= 1 ? 'text-blue-400' : 'text-gray-600 dark:text-gray-400'}`}>Normal Movement</div>
                       </div>
                       <div className={`flex-1 p-3 rounded-lg border ${demoStep >= 2 ? 'border-orange-500 bg-orange-500/10' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111827]'}`}>
                         <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Step 2</div>
                         <div className={`text-sm font-bold ${demoStep >= 2 ? 'text-orange-400' : 'text-gray-600 dark:text-gray-400'}`}>Trauma Impact</div>
                       </div>
                       <div className={`flex-1 p-3 rounded-lg border ${demoStep >= 3 ? 'border-red-500 bg-red-500/10' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111827]'}`}>
                         <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Step 3</div>
                         <div className={`text-sm font-bold ${demoStep >= 3 ? 'text-red-400' : 'text-gray-600 dark:text-gray-400'}`}>Stillness & Alert</div>
                       </div>
                     </div>
                   </div>
                   <button onClick={runStoryMode} disabled={demoStep > 0} className="w-full md:w-auto bg-purple-600 hover:bg-purple-500 px-8 py-5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(147,51,234,0.4)] transition disabled:opacity-50 mt-4 md:mt-0">
                     Play Engine Demo
                   </button>
                 </div>
               </Card>
            )}

            <Card className={`flex flex-col items-center justify-center py-16 mb-6 relative overflow-hidden ${(!isDetecting && !demoMode) ? 'opacity-50 pointer-events-none' : ''}`}>
              <div className="absolute inset-0 bg-blue-500/5 mix-blend-overlay"></div>
              <div className={`w-40 h-40 rounded-full border-4 flex items-center justify-center relative shadow-lg bg-white dark:bg-[#0B0F1A] ${(isDetecting || demoMode) ? 'border-green-400/20 shadow-[0_0_50px_rgba(74,222,128,0.15)]' : 'border-gray-200 dark:border-gray-700'}`}>
                <Activity className={`w-16 h-16 ${(isDetecting || demoMode) ? 'text-green-400' : 'text-gray-600'}`} />
                {(isDetecting || demoMode) && (
                  <motion.div 
                    animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }} 
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 rounded-full bg-green-400"
                  />
                )}
              </div>
              <h3 className="mt-8 text-2xl font-bold text-gray-900 dark:text-white tracking-wide">
                 {(isDetecting || demoMode) ? 'Protection Matrix Active' : 'Sensors Disabled'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-center mt-2 px-6 max-w-sm">
                 {(isDetecting || demoMode) ? 'Physics processor is parsing live environment variables mapping vector anomalies.' : 'Grant permissions to enable autonomous hardware tracking.'}
              </p>
            </Card>
            
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 ${(!isDetecting && !demoMode) ? 'opacity-50' : ''}`}>
               <EmergencyButton label="Slide or Press for Manual SOS" onClick={handleManualSOS} />
            </div>
          </motion.div>
        )}

        {alertLevel === 'popup' && (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-[#111827] border-l-8 border-yellow-500 p-8 rounded-2xl text-center shadow-2xl relative z-10"
          >
            {/* Incident Validation Timeline Graphic */}
            <div className="flex justify-center items-center gap-2 mb-8">
               <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-gray-900 dark:text-white shadow-[0_0_10px_#22c55e]"><CheckCircle2 size={16}/></div>
               <div className="h-1 w-8 bg-green-500"></div>
               <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-gray-900 dark:text-white shadow-[0_0_10px_#22c55e]"><CheckCircle2 size={16}/></div>
               <div className="h-1 w-8 bg-yellow-500 animate-pulse"></div>
               <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-[#111827] animate-pulse font-black shadow-[0_0_10px_#eab308]">3</div>
            </div>

            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Trauma Profile Detected</h3>
            <div className="text-yellow-400 font-black mb-4">94% Neural Confidence Verification</div>
            <p className="text-gray-300 mb-8 max-w-sm mx-auto text-lg leading-relaxed">
              Significant kinematic force registered. If you do not explicitly interact, automated dispatch protocols will initiate immediately.
            </p>
            
            <div className="text-7xl font-black text-yellow-500 mb-10 tracking-tighter shadow-yellow-500/20 drop-shadow-2xl">
              {countdown}<span className="text-4xl text-yellow-600 font-bold ml-1">s</span>
            </div>
            
            <div className="flex gap-4">
              <button 
                onClick={() => { resetSystem(); window.speechSynthesis.cancel(); }}
                className="flex-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white py-4 rounded-xl font-bold border border-gray-600 transition shadow-lg shadow-gray-900/50"
              >
                I'm Unharmed
              </button>
               <EmergencyButton label="Send Help Now" onClick={handleManualSOS} className="flex-1 shadow-lg shadow-red-900/50" />
            </div>
          </motion.div>
        )}

        {alertLevel === 'triggered' && (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }}
          >
            <Card className="p-8 text-center border-red-500 bg-white dark:bg-[#111827] shadow-[0_0_80px_rgba(239,68,68,0.2)]">
              <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-[ping_2s_infinite]">
                <PhoneCall className="w-12 h-12 text-gray-900 dark:text-white" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3 tracking-tight">P1 Signal Locked</h3>
              <p className="text-red-300 text-lg mb-6 max-w-md mx-auto">
                First Responders are tracking your exact telemetry coordinates. Keep lines clear.
              </p>

              {escalated && (
                 <div className="bg-orange-500/10 border border-orange-500/40 text-orange-400 p-3 rounded-lg flex items-center justify-center gap-2 mb-6 text-sm font-bold shadow-[0_0_20px_rgba(249,115,22,0.2)] animate-pulse">
                    <Activity size={18} /> Alert Escalated to Secondary Depots!
                 </div>
              )}
              
              <div className="bg-white dark:bg-[#0B0F1A] p-5 rounded-xl border border-gray-200 dark:border-gray-700 mb-8 text-left max-w-sm mx-auto flex items-center justify-center shadow-inner mt-4">
                 <div className="flex flex-col items-center gap-2">
                   <div className="flex items-center gap-3">
                     <div className="w-3 h-3 bg-red-500 rounded-full shadow-[0_0_10px_#ef4444] animate-[pulse_0.5s_infinite] mr-2" />
                     <span className="text-gray-300 font-mono tracking-wider">Broadcasting Vector Array</span>
                   </div>
                   {sensorData.lat && (
                     <div className="text-xs text-blue-400 font-mono tracking-widest mt-1">
                        [{sensorData.lat.toFixed(5)}, {sensorData.lng.toFixed(5)}]
                     </div>
                   )}
                 </div>
              </div>
              
              {cancelWindow > 0 ? (
                 <div className="text-gray-600 dark:text-gray-400 border-t border-gray-200 dark:border-gray-800 pt-6">
                    <p className="mb-4">Hardware misfire? Recall units securely in <strong className="text-gray-900 dark:text-white text-lg">{cancelWindow}s</strong></p>
                    <button 
                      onClick={() => { resetSystem(); setContactsNotified(false); window.speechSynthesis.cancel(); }}
                      className="mx-auto flex items-center justify-center gap-2 text-red-500 border border-red-900/50 bg-red-950/20 hover:bg-red-500/10 px-6 py-3 rounded-xl font-bold transition"
                    >
                      <XCircle className="w-5 h-5" /> Execute Rescue Abort
                    </button>
                 </div>
              ) : (
                <div className="mt-6 p-4 bg-blue-950/30 border border-blue-900/50 rounded-xl">
                  <p className="text-blue-400 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2"><MapPin size={16}/> Responders Dispatched</p>
                  <p className="text-gray-600 dark:text-gray-400 text-xs mt-1">Help is en route. Switch to Live Map layer to coordinate.</p>
                </div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
