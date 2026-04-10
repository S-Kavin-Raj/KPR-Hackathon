export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700/50 rounded-2xl shadow-xl ${className}`}>
      {children}
    </div>
  );
}

export function Badge({ status, text }) {
  const styles = {
    P1: 'bg-red-500/20 text-red-400 border-red-500/30',
    P2: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
    P3: 'bg-green-500/20 text-green-400 border-green-500/30',
    active: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    resolved: 'bg-gray-500/20 text-gray-600 dark:text-gray-400 border-gray-500/30',
    default: 'bg-gray-100 dark:bg-gray-800 text-gray-300 border-gray-200 dark:border-gray-700'
  };

  const currentStyle = styles[status] || styles.default;

  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-bold border uppercase tracking-wider ${currentStyle}`}>
      {text || status}
    </span>
  );
}

export function EmergencyButton({ onClick, label, isPulsing }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full py-5 rounded-2xl font-black text-2xl text-gray-900 dark:text-white transition transform active:scale-95 shadow-[0_0_30px_rgba(220,38,38,0.3)] border border-red-500/50
        ${isPulsing ? 'bg-red-600 hover:bg-red-500 animate-[pulse_1.5s_infinite]' : 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400'}
      `}
    >
      {label}
    </button>
  );
}
