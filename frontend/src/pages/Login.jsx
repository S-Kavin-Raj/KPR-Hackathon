import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, LogIn } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const handleAuth = async (e) => {
    e.preventDefault();
    
    // Auto role assignment based on hints in email for prototyping
    let role = 'victim';
    if (email.includes('responder')) role = 'responder';
    else if (email.includes('admin')) role = 'admin';

    login(role, email);
    
    const from = location.state?.from?.pathname || `/${role}/dashboard`;
    
    // specific redirects if default fallback doesn't match router paths perfectly
    if (role === 'responder' && from.includes('dashboard')) {
       navigate('/responder/alerts', { replace: true });
    } else {
       navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0F1A] px-4 selection:bg-red-500/30">
      <div className="bg-[#111827] p-10 rounded-3xl border border-gray-800 max-w-md w-full shadow-2xl relative overflow-hidden">
        
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-red-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl"></div>

        <div className="text-center mb-10 relative z-10">
          <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(220,38,38,0.4)]">
            <ShieldAlert className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-4xl font-black text-white tracking-tight">Access RESQAI</h2>
          <p className="text-gray-400 mt-2 text-sm">Enter the emergency response platform.</p>
        </div>
        
        <form onSubmit={handleAuth} className="space-y-6 relative z-10">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-[#0B0F1A] border border-gray-700 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-white transition text-sm"
              placeholder="responder@resqai.com"
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-[#0B0F1A] border border-gray-700 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-white transition text-sm"
              placeholder="••••••••"
              required 
            />
          </div>
          
          <button type="submit" className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.4)] transition transform active:scale-[0.98]">
            <LogIn size={20} /> Secure Login
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-800 text-center relative z-10">
          <p className="text-xs text-gray-500 mb-2">Role Detection via Email Text:</p>
          <div className="flex justify-center gap-2 text-[10px] font-mono text-gray-400">
             <span className="bg-gray-800 px-2 py-1 rounded">"admin@"</span>
             <span className="bg-gray-800 px-2 py-1 rounded">"responder@"</span>
             <span className="bg-gray-800 px-2 py-1 rounded">any (victim)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
