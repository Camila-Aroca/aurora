import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Repository } from "@/data/repositories/createRepository";

export function createEntityHooks<T extends { id: string }>(
  queryKey: string,
  repository: Repository<T>,
) {
  function useList() {
    return useQuery({ queryKey: [queryKey], queryFn: () => repository.list() });
  }

  function useSave() {
    const client = useQueryClient();
    return useMutation({
      mutationFn: (item: T) => repository.save(item),
      onSuccess: () => client.invalidateQueries({ queryKey: [queryKey] }),
    });
  }

  function useSaveMany() {
    const client = useQueryClient();
    return useMutation({
      mutationFn: (items: T[]) => repository.saveMany(items),
      onSuccess: () => client.invalidateQueries({ queryKey: [queryKey] }),
    });
  }

  function useRemove() {
    const client = useQueryClient();
    return useMutation({
      mutationFn: (id: string) => repository.remove(id),
      onSuccess: () => client.invalidateQueries({ queryKey: [queryKey] }),
    });
  }

  return { useList, useSave, useSaveMany, useRemove, queryKey };
}
