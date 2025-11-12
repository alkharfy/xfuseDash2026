import { getClients } from './actions';
import { columns } from './components/columns';
import { DataTable } from './components/data-table';
import { PageHeader } from '@/components/layout/page-header';
import { AddClientDialog } from '@/components/clients/add-client-dialog';

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <>
      <PageHeader title="العملاء">
        <AddClientDialog />
      </PageHeader>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <DataTable columns={columns} data={clients} />
      </div>
    </>
  );
}