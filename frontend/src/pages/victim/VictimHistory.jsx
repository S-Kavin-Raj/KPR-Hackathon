export default function VictimHistory() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-8">Incident History</h1>
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700/50 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white dark:bg-[#0B0F1A] border-b border-gray-200 dark:border-gray-700">
              <th className="p-4 text-gray-600 dark:text-gray-400 font-semibold text-sm uppercase">Date</th>
              <th className="p-4 text-gray-600 dark:text-gray-400 font-semibold text-sm uppercase">Type</th>
              <th className="p-4 text-gray-600 dark:text-gray-400 font-semibold text-sm uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr><td colSpan="3" className="p-8 text-center text-gray-500 italic">No past incidents recorded.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
