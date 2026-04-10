import { Card } from '../../components/ui';
export default function AdminResponders() {
  return (
    <div className="max-w-7xl mx-auto py-8">
      <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-8">Responder Management</h1>
      <Card className="p-16 text-center border-dashed border-gray-600 bg-white dark:bg-[#0B0F1A]">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Fleet Overview</h3>
        <p className="text-gray-500">Ambulance status and location tables go here.</p>
      </Card>
    </div>
  );
}
