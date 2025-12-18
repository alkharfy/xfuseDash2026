'use client';

import { createBrowserClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface UseSupabaseMutationOptions<TData, TVariables> {
  queryKey: string[];
  mutationFn: (variables: TVariables) => Promise<TData>;
  onSuccess?: (data: TData) => void | Promise<void>;
  onError?: (error: Error) => void;
  successMessage?: string;
  errorMessage?: string;
}

export function useSupabaseMutation<TData = any, TVariables = any>(
  options: UseSupabaseMutationOptions<TData, TVariables>
) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation<TData, Error, TVariables>({
    mutationFn: options.mutationFn,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: options.queryKey });
      if (options.onSuccess) {
        await options.onSuccess(data);
      }
      if (options.successMessage) {
        toast({
          title: 'Success',
          description: options.successMessage,
        });
      }
    },
    onError: (error) => {
      if (options.onError) {
        options.onError(error);
      }
      if (options.errorMessage) {
        toast({
          title: 'Error',
          description: options.errorMessage,
          variant: 'destructive',
        });
      }
    },
  });
}
