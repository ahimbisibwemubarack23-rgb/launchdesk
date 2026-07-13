import { useQuery, useMutation, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { apiClient } from '../api/client';

export function useApiQuery<T>(
  key: string[],
  url: string,
  options?: UseQueryOptions<T>
) {
  return useQuery<T>({
    queryKey: key,
    queryFn: async () => {
      const response = await apiClient.get(url);
      return response.data;
    },
    ...options,
  });
}

export function useApiMutation<T, V>(
  url: string,
  method: 'post' | 'put' | 'delete' = 'post',
  options?: UseMutationOptions<T, any, V>
) {
  return useMutation<T, any, V>({
    mutationFn: async (data: V) => {
      const response = await apiClient[method](url, data);
      return response.data;
    },
    ...options,
  });
}