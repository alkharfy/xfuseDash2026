import { getClients } from './actions';
import { columns } from './components/columns';
import { DataTable } from './components/data-table';

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">العملاء</h2>
      </div>
      <DataTable columns={columns} data={clients} />
    </div>
  );
}