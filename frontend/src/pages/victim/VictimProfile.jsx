import { useState } from 'react';
import { Card } from '../../components/ui';
import { useAuth } from '@/context/AuthContext';
import { Droplet, AlertCircle, Save } from 'lucide-react';

export default function VictimProfile() {
  const { user } = useAuth();
  
  const [medical, setMedical] = useState({
     bloodType: 'O+',
     allergies: 'Penicillin, Peanuts',
     contactName: 'Jane Doe',
     contactPhone: '+1 (555) 019-2831'
  });
  
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
     setSaving(true);
     setTimeout(() => setSaving(false), 1000);
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-8">Account & Medical ID</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <Card className="p-8 md:col-span-1 border-gray-200 dark:border-gray-800 text-center h-fit">
            <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-4xl text-gray-900 dark:text-white font-bold mx-auto mb-4 shadow-xl">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{user?.name || 'Local User'}</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{user?.email || 'user@example.com'}</p>
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 text-xs font-bold uppercase tracking-widest">
              {user?.role || 'Victim'} Status
            </div>
         </Card>
         
         <div className="md:col-span-2 space-y-6">
            <Card className="p-8 border-gray-200 dark:border-gray-800 border-l-4 border-l-red-500">
               <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2"><Droplet size={18} className="text-red-500"/> Emergency Medical Information</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-500 text-xs font-bold uppercase mb-2">Blood Type</label>
                    <input 
                      value={medical.bloodType} onChange={e=>setMedical({...medical, bloodType: e.target.value})}
                      className="w-full bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-red-500 outline-none transition" 
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 text-xs font-bold uppercase mb-2">Known Allergies</label>
                    <input 
                      value={medical.allergies} onChange={e=>setMedical({...medical, allergies: e.target.value})}
                      className="w-full bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-red-500 outline-none transition" 
                    />
                  </div>
               </div>
            </Card>

            <Card className="p-8 border-gray-200 dark:border-gray-800 border-l-4 border-l-green-500">
               <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2"><AlertCircle size={18} className="text-green-500"/> ICE (In Case of Emergency) Contact</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-500 text-xs font-bold uppercase mb-2">Contact Name</label>
                    <input 
                      value={medical.contactName} onChange={e=>setMedical({...medical, contactName: e.target.value})}
                      className="w-full bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-green-500 outline-none transition" 
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 text-xs font-bold uppercase mb-2">Contact Phone</label>
                    <input 
                      value={medical.contactPhone} onChange={e=>setMedical({...medical, contactPhone: e.target.value})}
                      className="w-full bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-green-500 outline-none transition" 
                    />
                  </div>
               </div>
            </Card>

            <div className="flex justify-end mt-8">
               <button onClick={handleSave} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-xl font-bold shadow-[0_0_15px_rgba(37,99,235,0.3)] transition text-gray-900 dark:text-white">
                  {saving ? <span className="animate-spin inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></span> : <Save size={18}/>}
                  {saving ? 'Saving...' : 'Save Profile Details'}
               </button>
            </div>
         </div>
      </div>
    </div>
  );
}
