import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ShieldAlert, LogIn } from 'lucide-react';
import axios from 'axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Connects to actual backend
      const res = await axios.post('http://localhost:5000/api/auth/login', {
        email, 
        password
      });

      const { token, role, name, id } = res.data;
      
      // Pass both user data and explicit DB token to AuthContext
      login({ id, role, name, email }, token);
      
      const from = location.state?.from?.pathname || (role === 'responder' ? '/responder/alerts' : `/${role}/dashboard`);
      
      // Specific redirects if default fallback doesn't match paths
      if (role === 'responder' && from.includes('dashboard')) {
         navigate('/responder/alerts', { replace: true });
      } else {
         navigate(from, { replace: true });
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
         setError(err.response.data.error);
      } else {
         setError('Failed to connect to authentication server.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0B0F1A] px-4 selection:bg-red-500/30">
      <div className="bg-white dark:bg-[#111827] p-10 rounded-3xl border border-gray-200 dark:border-gray-800 max-w-md w-full shadow-2xl relative overflow-hidden">
        
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-red-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl"></div>

        <div className="text-center mb-8 relative z-10">
          <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(220,38,38,0.4)]">
            <ShieldAlert className="w-8 h-8 text-gray-900 dark:text-white" />
          </div>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Access RESQAI</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm">Enter the emergency response platform.</p>
        </div>
        
        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500 text-sm text-center font-semibold relative z-10">
             {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-6 relative z-10">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-gray-900 dark:text-white transition text-sm"
              placeholder="user@resqai.com"
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-gray-900 dark:text-white transition text-sm"
              placeholder="••••••••"
              required 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className={`w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-500 text-gray-900 dark:text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.4)] transition transform active:scale-[0.98] ${loading ? 'opacity-70 pointer-events-none' : ''}`}
          >
            {loading ? <span className="animate-spin w-5 h-5 border-2 border-white/50 border-t-white rounded-full"></span> : <LogIn size={20} />}
            {loading ? 'Authenticating...' : 'Secure Login'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800 text-center relative z-10 text-sm">
           <span className="text-gray-500">Need an account?</span>{' '}
           <Link to="/auth/register" className="text-blue-400 hover:text-blue-300 font-semibold underline">Register here</Link>
        </div>
      </div>
    </div>
  );
}
