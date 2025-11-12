'use client';

import { useState } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface UseSupabaseMutationOptions {
  table: string;
  onSuccess?: (data?: any) => void | Promise<void>;
  onError?: (error: Error) => void;
  successMessage?: string;
  errorMessage?: string;
  showToast?: boolean;
}

interface UseSupabaseMutationResult {
  insert: (data: any) => Promise<any>;
  update: (id: string, data: any) => Promise<any>;
  remove: (id: string) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Custom hook for Supabase mutations (INSERT, UPDATE, DELETE)
 *
 * @example
 * const { insert, update, remove, isLoading } = useSupabaseMutation({
 *   table: 'clients',
 *   successMessage: 'تم الحفظ بنجاح',
 *   onSuccess: () => refetch()
 * });
 *
 * await insert({ name: 'John', phone: '123456789' });
 * await update('client-id', { name: 'Updated Name' });
 * await remove('client-id');
 */
export function useSupabaseMutation(
  options: UseSupabaseMutationOptions
): UseSupabaseMutationResult {
  const supabase = createBrowserClient();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const showToast = options.showToast !== false; // Default to true

  const insert = async (data: any) => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: result, error: insertError } = await supabase
        .from(options.table)
        .insert(data)
        .select()
        .single();

      if (insertError) throw insertError;

      if (showToast) {
        toast({
          title: 'نجح',
          description: options.successMessage || 'تم الإضافة بنجاح',
        });
      }

      if (options.onSuccess) {
        await options.onSuccess(result);
      }

      return result;
    } catch (err) {
      const error = err as Error;
      setError(error);

      if (showToast) {
        toast({
          title: 'خطأ',
          description: options.errorMessage || error.message || 'فشلت العملية',
          variant: 'destructive',
        });
      }

      if (options.onError) {
        options.onError(error);
      }

      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const update = async (id: string, data: any) => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: result, error: updateError } = await supabase
        .from(options.table)
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (updateError) throw updateError;

      if (showToast) {
        toast({
          title: 'نجح',
          description: options.successMessage || 'تم التحديث بنجاح',
        });
      }

      if (options.onSuccess) {
        await options.onSuccess(result);
      }

      return result;
    } catch (err) {
      const error = err as Error;
      setError(error);

      if (showToast) {
        toast({
          title: 'خطأ',
          description: options.errorMessage || error.message || 'فشلت العملية',
          variant: 'destructive',
        });
      }

      if (options.onError) {
        options.onError(error);
      }

      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const remove = async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const { error: deleteError } = await supabase
        .from(options.table)
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      if (showToast) {
        toast({
          title: 'نجح',
          description: options.successMessage || 'تم الحذف بنجاح',
        });
      }

      if (options.onSuccess) {
        await options.onSuccess();
      }
    } catch (err) {
      const error = err as Error;
      setError(error);

      if (showToast) {
        toast({
          title: 'خطأ',
          description: options.errorMessage || error.message || 'فشلت العملية',
          variant: 'destructive',
        });
      }

      if (options.onError) {
        options.onError(error);
      }

      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    insert,
    update,
    remove,
    isLoading,
    error,
  };
}
