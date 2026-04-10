import { useState } from 'react';
import { motion } from 'framer-motion';
import { HeartPulse, Activity, Watch, CheckCircle2, XCircle, LayoutDashboard, Radio, PhoneCall, Clock, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useDetection from '../../utils/useDetection';

export default function WatchDashboard() {
  const { 
    watchConnected, setWatchConnected, 
    watchHR, setWatchHR, 
    watchMovement, setWatchMovement 
  } = useDetection();

  const [bluetoothDevice, setBluetoothDevice] = useState(null);
  const [btError, setBtError] = useState('');
  const navigate = useNavigate();

  const handleConnectWatch = async () => {
    if (watchConnected) {
      // Disconnect
      if (bluetoothDevice && bluetoothDevice.gatt.connected) {
        bluetoothDevice.gatt.disconnect();
      }
      setBluetoothDevice(null);
      setWatchConnected(false);
      setWatchHR(null);
      setWatchMovement(null);
      setBtError('');
      return;
    }

    try {
      if (!navigator.bluetooth) {
        throw new Error('Bluetooth not supported');
      }

      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['heart_rate'] }]
      });
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService('heart_rate');
      const characteristic = await service.getCharacteristic('heart_rate_measurement');

      await characteristic.startNotifications();

      characteristic.addEventListener('characteristicvaluechanged', (event) => {
        const value = event.target.value;
        const currentHR = value.getUint8(1);
        setWatchHR(currentHR);
        setWatchMovement('Active'); 
      });

      setBluetoothDevice(device);
      setWatchConnected(true);
      setBtError('');
    } catch (err) {
      console.warn("Bluetooth Error:", err);
      let errorMsg = 'Connection failed';
      if (err.name === 'NotFoundError' || err.message.includes('User cancelled')) {
        errorMsg = 'Connection cancelled';
      } else if (err.message.includes('not supported')) {
        errorMsg = 'Bluetooth not supported';
      }
      setBtError(errorMsg);
      setWatchConnected(false); // Strictly enforce failure state
    }
  };

  const isCriticalHR = watchHR && watchHR > 130;
  const isCriticalMovement = watchMovement === 'No Movement';
  const hasData = watchHR !== null;

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-50 dark:bg-[#0B0F1A] transition-colors duration-200 p-8">
      
      {/* Navigation Router Row */}
      <nav className="w-full max-w-4xl flex flex-wrap gap-3 mb-8 justify-center bg-white dark:bg-[#0f172a] p-4 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-md">
         <button onClick={() => navigate('/victim/dashboard')} className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 px-4 py-2 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 transition">
            <LayoutDashboard size={16}/> Dashboard
         </button>
         <button onClick={() => navigate('/victim/live')} className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 px-4 py-2 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 transition">
            <Radio size={16}/> Live Detect
         </button>
         <button onClick={() => navigate('/victim/report')} className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 px-4 py-2 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 transition">
            <PhoneCall size={16}/> Manual SOS
         </button>
         <button onClick={() => navigate('/victim/history')} className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 px-4 py-2 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 transition">
            <Clock size={16}/> History
         </button>
         <button onClick={() => navigate('/victim/profile')} className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 px-4 py-2 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 transition">
            <UserCircle size={16}/> Profile
         </button>
      </nav>

      <div className="flex flex-col md:flex-row gap-12 items-center bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 p-8 rounded-3xl shadow-xl w-full max-w-4xl transition-colors duration-200">
        
        {/* Apple Watch Visual Representation */}
        <div className="w-[240px] h-[300px] bg-black rounded-[45px] border-[8px] border-gray-300 dark:border-gray-800 flex flex-col items-center justify-center p-6 relative shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
          {/* Digital Crown */}
          <div className="absolute -right-4 top-16 w-3 h-10 bg-gray-400 dark:bg-gray-700 rounded-l-none rounded-r-md"></div>
          {/* Side Button */}
          <div className="absolute -right-3 top-32 w-2 h-14 bg-gray-400 dark:bg-gray-700 rounded-l-none rounded-r-md"></div>

          {!watchConnected ? (
             <div className="text-center">
               <Watch size={40} className="text-gray-600 mx-auto mb-2 opacity-50" />
               <div className="text-white text-xs font-bold uppercase tracking-widest opacity-50">Connect Watch</div>
             </div>
          ) : !hasData ? (
             <div className="text-center">
               <Activity size={30} className="text-blue-500 mx-auto mb-3 animate-spin"/>
               <div className="text-blue-400 text-xs font-bold w-full">Waiting for device data...</div>
             </div>
          ) : (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center w-full flex flex-col gap-4">
              {/* HR Display */}
              <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800 w-full relative overflow-hidden">
                 <HeartPulse className={`w-8 h-8 mx-auto mb-2 ${isCriticalHR ? 'text-red-500 animate-[pulse_0.3s_infinite]' : 'text-green-500 animate-[pulse_1s_infinite]'}`} />
                 <div className="text-3xl font-bold font-mono text-white">
                   {watchHR} <span className={`text-xs ${isCriticalHR ? 'text-red-500' : 'text-green-500'}`}>BPM</span>
                 </div>
              </div>

              {/* Movement Display */}
              <div className="bg-gray-900 rounded-2xl p-3 border border-gray-800 w-full">
                 <Activity className={`w-6 h-6 mx-auto mb-1 ${isCriticalMovement ? 'text-red-500' : 'text-blue-500'}`} />
                 <div className={`text-xs font-bold uppercase tracking-widest ${isCriticalMovement ? 'text-red-500' : 'text-blue-400'}`}>
                   {watchMovement}
                 </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Control Panel */}
        <div className="flex-1 w-full text-gray-900 dark:text-white">
          <h2 className="text-2xl font-black mb-2 flex items-center gap-3">
             <Watch className="text-blue-500" /> RESQ-LINK Smartwatch 
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-8">
            Connect your physical bluetooth wearable to safely stream verifiable biological metrics into the crash matrix system.
          </p>

          <div className="bg-gray-100 dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 mb-6">
             <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm uppercase tracking-widest text-gray-500">Connection Status</span>
                {watchConnected ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full"><CheckCircle2 size={12}/> Connected ✅</span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-gray-600 dark:text-gray-400 bg-gray-200 dark:bg-gray-800 px-3 py-1 rounded-full"><XCircle size={12}/> Not Connected</span>
                )}
             </div>
             
             <button 
               onClick={handleConnectWatch} 
               className={`w-full py-3 rounded-lg font-bold transition flex justify-center items-center gap-2 ${
                 watchConnected ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-400 dark:hover:bg-red-900/60' : 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700'
               }`}
             >
               {watchConnected ? 'Disconnect Watch' : 'Connect Watch'}
             </button>
             {btError && <p className="text-xs font-bold text-red-500 mt-3 text-center">{btError}</p>}
          </div>

        </div>
      </div>
    </div>
  );
}
