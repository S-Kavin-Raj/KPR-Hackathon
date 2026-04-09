import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Activity, XCircle, PhoneCall, Mic, Users } from 'lucide-react';
import useDetection from '../../utils/useDetection';
import { Card, EmergencyButton, Badge } from '../../components/ui';

export default function VictimDashboard() {
  const { isDetecting, startDetection, stopDetection, alertLevel, setAlertLevel } = useDetection();
  const [countdown, setCountdown] = useState(20);
  const [cancelWindow, setCancelWindow] = useState(30);
  const [contactsNotified, setContactsNotified] = useState(false);

  useEffect(() => {
    if (alertLevel === 'popup') {
      if (navigator.vibrate) navigator.vibrate([500, 250, 500, 250, 500]);
    }
    if (alertLevel === 'triggered') {
      // Simulate notifying smart contacts
      setTimeout(() => setContactsNotified(true), 2000);
    } else {
      setContactsNotified(false);
    }
  }, [alertLevel]);

  // Popup 20s countdown
  useEffect(() => {
    let timer;
    if (alertLevel === 'popup') {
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
    return () => clearInterval(timer);
  }, [alertLevel, setAlertLevel]);

  // False Alert Recovery 30s countdown
  useEffect(() => {
    let timer;
    if (alertLevel === 'triggered') {
      timer = setInterval(() => {
        setCancelWindow((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0; // Finalized
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setCancelWindow(30);
    }
    return () => clearInterval(timer);
  }, [alertLevel]);

  const handleManualSOS = () => setAlertLevel('triggered');
  const handleVoiceTrigger = () => setAlertLevel('triggered'); // Simulate ML voice activation

  return (
    <div className="max-w-2xl mx-auto py-8">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Status Overview</h1>
          <p className="text-gray-400 mt-1">Multi-signal & Voice monitoring active</p>
        </div>
        <Badge status={isDetecting ? 'P3' : 'resolved'} text={isDetecting ? 'SENSORS ACTIVE' : 'PAUSED'} />
      </header>

      <AnimatePresence mode="wait">
        {alertLevel === 'safe' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
          >
            <Card className="flex flex-col items-center justify-center py-16 mb-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-blue-500/5 mix-blend-overlay"></div>
              <div className="w-40 h-40 rounded-full border-4 border-green-400/20 flex items-center justify-center relative shadow-[0_0_50px_rgba(74,222,128,0.15)] bg-[#0B0F1A]">
                <Activity className="w-16 h-16 text-green-400" />
                <motion.div 
                  animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }} 
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 rounded-full bg-green-400"
                />
              </div>
              <h3 className="mt-8 text-2xl font-bold text-white tracking-wide">Monitoring Active</h3>
              <p className="text-gray-400 text-center mt-2 px-6 max-w-sm">
                System is actively analyzing motion patterns and impacts. You are protected.
              </p>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <EmergencyButton label="Slide or Press for Manual SOS" onClick={handleManualSOS} />
              
              <button 
                onClick={handleVoiceTrigger}
                className="w-full py-5 rounded-2xl font-bold flex items-center justify-center gap-3 text-white transition shadow-lg bg-gray-800 hover:bg-gray-700 border border-gray-600"
              >
                 <Mic size={24} className="text-blue-400" /> Simulate "HELP" Voice
              </button>
            </div>
          </motion.div>
        )}

        {alertLevel === 'popup' && (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="bg-[#111827] border-l-8 border-yellow-500 p-8 rounded-2xl text-center shadow-2xl"
          >
            <AlertTriangle className="w-20 h-20 text-yellow-500 mx-auto mb-6 animate-pulse" />
            <h3 className="text-3xl font-bold text-white mb-3">Severe Impact Detected</h3>
            <p className="text-gray-300 mb-8 max-w-sm mx-auto text-lg">
              Are you okay? If you do not respond, we will automatically dispatch emergency services.
            </p>
            
            <div className="text-7xl font-black text-yellow-500 mb-10 tracking-tighter">
              {countdown}<span className="text-4xl text-yellow-600 font-bold ml-1">s</span>
            </div>
            
            <div className="flex gap-4">
              <button 
                onClick={() => { setAlertLevel('safe'); startDetection(); }}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-4 rounded-xl font-bold border border-gray-600 transition"
              >
                I'm OK
              </button>
               <EmergencyButton label="Send Help Now" onClick={handleManualSOS} className="flex-1" />
            </div>
          </motion.div>
        )}

        {alertLevel === 'triggered' && (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          >
            <Card className="p-8 text-center border-red-500 shadow-[0_0_40px_rgba(239,68,68,0.2)]">
              <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-[ping_2s_infinite]">
                <PhoneCall className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-3">P1 Rescue Alert Sent</h3>
              <p className="text-red-300 text-lg mb-6 max-w-md mx-auto">
                Emergency responders have been notified with your exact tracking location.
              </p>

              {contactsNotified && (
                 <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-3 rounded-lg flex items-center justify-center gap-2 mb-6 text-sm font-bold animate-pulse">
                    <Users size={18} /> Emergency Contacts Notified!
                 </div>
              )}
              
              <div className="bg-[#0B0F1A] p-5 rounded-xl border border-gray-700 mb-8 text-left max-w-sm mx-auto flex items-center justify-center">
                 <div className="flex items-center gap-3">
                   <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-2" />
                   <span className="text-gray-300 font-mono tracking-wider">Transmitting live coords...</span>
                 </div>
              </div>
              
              {cancelWindow > 0 ? (
                <div className="text-gray-400 border-t border-gray-800 pt-6">
                  <p className="mb-4">Mistaken alert? Cancel dispatch for <strong className="text-white">{cancelWindow}s</strong></p>
                  <button 
                    onClick={() => { setAlertLevel('safe'); startDetection(); setContactsNotified(false); }}
                    className="mx-auto flex items-center justify-center gap-2 text-red-500 hover:bg-red-500/10 px-6 py-3 rounded-xl font-bold"
                  >
                    <XCircle className="w-5 h-5" /> Cancel Rescue Operation
                  </button>
                </div>
              ) : (
                <p className="mt-6 text-gray-400 font-medium">Responders are officially en route. Stay calm.</p>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
