export default function VictimReport() {
  return (
    <div className="max-w-2xl mx-auto py-8 text-center">
      <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-4">Manual Incident Report</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Submit details if auto-detection failed or you're reporting for another person.</p>
      
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700/50 rounded-2xl p-8 text-left shadow-xl">
        <label className="block text-gray-600 dark:text-gray-400 text-sm font-bold mb-2">Emergency Type</label>
        <select className="w-full bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white mb-6 focus:border-red-500 outline-none">
          <option>Vehicle Crash</option>
          <option>Medical Emergency</option>
          <option>Assault / Danger</option>
          <option>Other</option>
        </select>
        
        <label className="block text-gray-600 dark:text-gray-400 text-sm font-bold mb-2">Additional Details (Optional)</label>
        <textarea rows="4" className="w-full bg-white dark:bg-[#0B0F1A] border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white mb-8 resize-none focus:border-blue-500 outline-none" placeholder="Describe the situation..."></textarea>
      
        <button className="w-full py-4 text-gray-900 dark:text-white font-bold rounded-xl bg-red-600 hover:bg-red-500 shadow-[0_0_15px_rgba(220,38,38,0.4)] transition">
           Submit Alert
        </button>
      </div>
    </div>
  );
}
