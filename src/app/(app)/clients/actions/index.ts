'use server';

import { createServerClient } from '@/lib/supabase/server';
import type { Client } from '@/lib/types';

export async function getClients(): Promise<Client[]> {
  const supabase = await createServerClient();
  const { data, error } = await supabase.from('clients').select('*');

  if (error) {
    console.error('Error fetching clients:', error);
    return [];
  }

  return data as Client[];
}