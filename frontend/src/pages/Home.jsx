import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldAlert, Activity, Navigation, ExternalLink } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white dark:bg-[#0B0F1A] text-gray-900 dark:text-white">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center px-4 max-w-4xl w-full"
      >
        <div className="w-24 h-24 bg-gradient-to-br from-red-600 to-orange-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-[0_0_40px_rgba(220,38,38,0.4)]">
          <ShieldAlert className="w-12 h-12 text-gray-900 dark:text-white" />
        </div>
        
        <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400 mb-6 tracking-tight">
          RESQAI
        </h1>
        <p className="text-2xl text-gray-600 dark:text-gray-400 font-medium max-w-2xl mx-auto mb-12 leading-relaxed">
          The intelligent emergency response system that ensures critical aid is dispatched, <span className="text-gray-300 font-bold">even when everything goes wrong.</span>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto mb-16">
           <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-6 rounded-2xl text-left">
              <Activity className="text-green-400 mb-4 h-8 w-8" />
              <h3 className="font-bold text-lg mb-2">Automated Detection</h3>
              <p className="text-gray-500 text-sm">Multi-signal filtering isolates drops from devastating crashes, leveraging AI & physics mapping.</p>
           </div>
           <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-6 rounded-2xl text-left">
              <Navigation className="text-blue-400 mb-4 h-8 w-8" />
              <h3 className="font-bold text-lg mb-2">Resilient Dispatch</h3>
              <p className="text-gray-500 text-sm">Works offline via local telemetry caching, instantly synchronizing backroom arrays.</p>
           </div>
        </div>

        <Link 
          to="/auth/login" 
          className="inline-flex items-center gap-3 px-8 py-5 bg-blue-600 hover:bg-blue-500 text-gray-900 dark:text-white font-black text-lg rounded-2xl shadow-[0_0_25px_rgba(37,99,235,0.4)] transition transform hover:-translate-y-1"
        >
          Access Platform <ExternalLink size={20}/>
        </Link>
      </motion.div>
    </div>
  );
}
