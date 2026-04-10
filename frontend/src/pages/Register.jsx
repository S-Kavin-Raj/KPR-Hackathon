import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, UserPlus } from 'lucide-react';
import axios from 'axios';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'victim'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await axios.post('http://localhost:5000/api/auth/register', formData);
      // After successful registration, redirect to login
      navigate('/auth/login', { replace: true });
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
         setError(err.response.data.error);
      } else {
         setError('Failed to connect to authentication server. Is the database running?');
      }
    } finally {
       setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0B0F1A] px-4 py-8 selection:bg-red-500/30">
      <div className="bg-white dark:bg-[#111827] p-8 md:p-10 rounded-3xl border border-gray-200 dark:border-gray-800 max-w-md w-full shadow-2xl relative overflow-hidden">
        
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-red-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl"></div>

        <div className="text-center mb-8 relative z-10">
          <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(220,38,38,0.4)]">
            <ShieldAlert className="w-8 h-8 text-gray-900 dark:text-white" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Join Deployment</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm">Register to the crisis network.</p>
        </div>
        
        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500 text-sm text-center font-semibold relative z-10">
             {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4 relative z-10">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Full Name</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-4 py-3 bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-gray-900 dark:text-white text-sm"
              placeholder="John Doe"
              required 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Email</label>
               <input 
                 type="email" 
                 value={formData.email}
                 onChange={(e) => setFormData({...formData, email: e.target.value})}
                 className="w-full px-4 py-3 bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 outline-none text-gray-900 dark:text-white text-sm"
                 placeholder="name@example.com"
                 required 
               />
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Phone</label>
               <input 
                 type="tel" 
                 value={formData.phone}
                 onChange={(e) => setFormData({...formData, phone: e.target.value})}
                 className="w-full px-4 py-3 bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 outline-none text-gray-900 dark:text-white text-sm"
                 placeholder="+1 (555) 000-0000"
               />
             </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Password</label>
            <input 
              type="password" 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full px-4 py-3 bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-gray-900 dark:text-white text-sm"
              placeholder="••••••••"
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Platform Role</label>
            <select 
               value={formData.role}
               onChange={e => setFormData({...formData, role: e.target.value})}
               className="w-full px-4 py-3 bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 outline-none text-gray-900 dark:text-white text-sm"
            >
               <option value="victim">Standard Civilian (Victim UI)</option>
               <option value="responder">First Responder (Dispatch UI)</option>
               <option value="admin">Administrator (Command Center)</option>
            </select>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className={`w-full flex justify-center items-center gap-2 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-gray-900 dark:text-white font-bold py-4 rounded-xl mt-4 transition active:scale-[0.98] shadow-lg ${loading ? 'opacity-70 pointer-events-none' : ''}`}
          >
            {loading ? <span className="animate-spin w-5 h-5 border-2 border-white/50 border-t-white rounded-full"></span> : <UserPlus size={20} />}
            {loading ? 'Creating Credentials...' : 'Create Account Node'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800 text-center relative z-10 text-sm">
           <span className="text-gray-500">Already initialized?</span>{' '}
           <Link to="/auth/login" className="text-red-400 hover:text-red-300 font-semibold underline">Authenticate</Link>
        </div>
      </div>
    </div>
  );
}
