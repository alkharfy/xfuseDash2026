import { useState, useEffect } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';

export interface UseSupabaseQueryOptions {
  table: string;
  select?: string;
  filter?: Record<string, any>;
  order?: { column: string; ascending?: boolean };
  limit?: number;
  realtime?: boolean;
  realtimeEvent?: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
}

export interface UseSupabaseQueryResult<T> {
  data: T[] | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Custom hook for querying Supabase with optional real-time updates
 *
 * @example
 * const { data, isLoading, error, refetch } = useSupabaseQuery({
 *   table: 'clients',
 *   select: '*',
 *   filter: { status: 'active' },
 *   order: { column: 'created_at', ascending: false },
 *   realtime: true
 * });
 */
export function useSupabaseQuery<T = any>(
  options: UseSupabaseQueryOptions
): UseSupabaseQueryResult<T> {
  const supabase = createBrowserClient();
  const [data, setData] = useState<T[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      let query = supabase.from(options.table).select(options.select || '*');

      // Apply filters
      if (options.filter) {
        Object.entries(options.filter).forEach(([key, value]) => {
          query = query.eq(key, value);
        });
      }

      // Apply ordering
      if (options.order) {
        query = query.order(options.order.column, {
          ascending: options.order.ascending ?? true,
        });
      }

      // Apply limit
      if (options.limit) {
        query = query.limit(options.limit);
      }

      const { data: result, error: queryError } = await query;

      if (queryError) throw queryError;

      setData(result as T[]);
    } catch (err) {
      setError(err as Error);
      console.error('useSupabaseQuery error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Setup realtime subscription if enabled
    if (options.realtime) {
      const realtimeChannel = supabase
        .channel(`${options.table}_changes`)
        .on(
          'postgres_changes',
          {
            event: options.realtimeEvent || '*',
            schema: 'public',
            table: options.table,
          },
          (payload) => {
            // Refetch data when changes occur
            fetchData();
          }
        )
        .subscribe();

      setChannel(realtimeChannel);

      return () => {
        supabase.removeChannel(realtimeChannel);
      };
    }
  }, [
    options.table,
    options.select,
    JSON.stringify(options.filter),
    JSON.stringify(options.order),
    options.limit,
    options.realtime,
  ]);

  return {
    data,
    isLoading,
    error,
    refetch: fetchData,
  };
}
