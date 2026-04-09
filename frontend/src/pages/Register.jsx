import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, UserPlus } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'victim' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const payload = {
        name: form.name,
        password: form.password,
        role: form.role,
        ...(form.email ? { email: form.email } : {}),
        ...(form.phone ? { phone: form.phone } : {})
      };

      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      navigate('/auth/login', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0F1A] px-4">
      <div className="bg-[#111827] p-10 rounded-3xl border border-gray-800 max-w-md w-full shadow-2xl relative overflow-hidden">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(220,38,38,0.4)]">
            <ShieldAlert className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-4xl font-black text-white tracking-tight">Create Account</h2>
          <p className="text-gray-400 mt-2 text-sm">Register for the RESQAI emergency platform.</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}
          <input className="w-full px-5 py-4 bg-[#0B0F1A] border border-gray-700 rounded-xl text-white" placeholder="Full name" value={form.name} onChange={(e) => updateField('name', e.target.value)} required />
          <input className="w-full px-5 py-4 bg-[#0B0F1A] border border-gray-700 rounded-xl text-white" placeholder="Email address" type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} />
          <input className="w-full px-5 py-4 bg-[#0B0F1A] border border-gray-700 rounded-xl text-white" placeholder="Phone number" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
          <input className="w-full px-5 py-4 bg-[#0B0F1A] border border-gray-700 rounded-xl text-white" placeholder="Password" type="password" value={form.password} onChange={(e) => updateField('password', e.target.value)} required />
          <select className="w-full px-5 py-4 bg-[#0B0F1A] border border-gray-700 rounded-xl text-white" value={form.role} onChange={(e) => updateField('role', e.target.value)}>
            <option value="victim">Victim</option>
            <option value="responder">Responder</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition">
            <UserPlus size={20} /> {isLoading ? 'Creating...' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
