import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HeartPulse, Activity } from 'lucide-react';

export default function WatchDashboard() {
  const [hr, setHr] = useState(72);
  const [status, setStatus] = useState('Monitoring'); // Monitoring, Fall Detected
  const [countdown, setCountdown] = useState(15);

  useEffect(() => {
    const int = setInterval(() => {
      // Simulate HR slight variations
      if (status === 'Monitoring') {
        setHr(prev => prev + Math.floor(Math.random() * 5) - 2);
      }
    }, 2000);
    return () => clearInterval(int);
  }, [status]);

  const triggerFall = () => {
    setStatus('Fall Detected');
    setHr(120); // Spiked HR
  };

  useEffect(() => {
    let timer;
    if (status === 'Fall Detected') {
      timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setStatus('SOS Sent');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [status]);

  return (
    <div className="flex h-screen items-center justify-center bg-slate-900 border border-slate-700">
      <div className="w-[200px] h-[200px] bg-black rounded-full border-4 border-slate-600 flex flex-col items-center justify-center p-4 relative shadow-[0_0_20px_#000]">
        
        {status === 'Monitoring' && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center">
            <HeartPulse className="w-8 h-8 text-red-500 mx-auto mb-2 animate-pulse" />
            <div className="text-3xl font-bold font-mono text-white">{hr} <span className="text-xs text-red-500">BPM</span></div>
            <div className="text-[10px] text-green-400 mt-1 uppercase tracking-widest">{status}</div>
          </motion.div>
        )}

        {status === 'Fall Detected' && (
          <motion.div initial={{scale:0.5, opacity:0}} animate={{scale:1, opacity:1}} className="text-center w-full">
            <Activity className="w-8 h-8 text-orange-500 mx-auto mb-1 animate-ping" />
            <div className="text-sm font-bold text-orange-400 leading-tight">Hard Fall<br/>Detected!</div>
            <div className="text-3xl font-bold text-white my-1">{countdown}s</div>
            <button 
              onClick={() => { setStatus('Monitoring'); setCountdown(15); setHr(75); }}
              className="text-[10px] bg-slate-800 text-white px-3 py-1 rounded-full border border-slate-600 active:bg-slate-700"
            >
              I'M OK
            </button>
          </motion.div>
        )}

        {status === 'SOS Sent' && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center">
            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-2 animate-pulse">
              <span className="text-xs font-bold text-white">SOS</span>
            </div>
            <div className="text-xs font-bold text-red-400">P1 Alert<br/>Sent via Phone via BLE</div>
          </motion.div>
        )}
      </div>

      <div className="ml-8 text-slate-500 max-w-[200px]">
        <h3 className="font-bold mb-2">Simulate Watch Data:</h3>
        <button onClick={triggerFall} className="bg-orange-900/50 hover:bg-orange-800/50 border border-orange-700 text-orange-200 text-sm px-4 py-2 rounded-lg w-full">
          Trigger Hard Fall + HR Spike
        </button>
      </div>
    </div>
  );
}
