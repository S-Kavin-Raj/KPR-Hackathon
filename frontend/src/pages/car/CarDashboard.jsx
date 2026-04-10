import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Navigation } from 'lucide-react';
import { useParams } from 'react-router-dom';

export default function CarDashboard() {
  const { incidentId } = useParams();
  const [alert, setAlert] = useState(true);

  // Landscape optimized UI matching a modern infotainment display
  return (
    <div className="w-full h-screen bg-black text-gray-900 dark:text-white flex overflow-hidden">
      {/* Sidebar Navigation */}
      <div className="w-24 bg-zinc-900 border-r border-zinc-800 flex flex-col items-center py-8 gap-8">
        <Navigation className="w-10 h-10 text-zinc-500" />
        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(220,38,38,0.5)]">
          <AlertCircle className="w-6 h-6 text-gray-900 dark:text-white" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 flex flex-col justify-center relative">
        <div className="absolute top-8 right-8 text-zinc-500 font-mono text-xl">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
        
        <AnimatePresence>
          {alert && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              className="bg-zinc-900 border-l-8 border-red-600 p-10 rounded-2xl shadow-2xl max-w-3xl"
            >
              <h2 className="text-5xl font-bold mb-4 drop-shadow-md flex items-center md:flex-row flex-col gap-6">
                <span className="text-red-500">SEVERE IMPACT DETECTED</span>
              </h2>
              <p className="text-2xl text-zinc-300 mb-10">We noticed a sudden halt and impact. Communicating with your phone to verify your status.</p>
              
              <div className="flex gap-6">
                <button onClick={() => setAlert(false)} className="px-8 py-6 bg-zinc-800 hover:bg-zinc-700 text-2xl font-semibold rounded-xl flex-1 text-gray-900 dark:text-white transition">
                  I am OK (False Alarm)
                </button>
                <button className="px-8 py-6 bg-red-600 hover:bg-red-500 text-2xl font-semibold rounded-xl flex-1 text-gray-900 dark:text-white shadow-[0_0_30px_rgba(220,38,38,0.4)] transition">
                  CALL 911 / SOS
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!alert && (
          <div className="text-center text-zinc-500">
            <Navigation className="w-24 h-24 mx-auto mb-4 opacity-50" />
            <h2 className="text-3xl font-semibold">Navigation Active</h2>
          </div>
        )}
      </div>
    </div>
  );
}
