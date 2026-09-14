import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { settingsTable } from "@/data/repositories";

export function useSetting<T>(key: string, fallback: T) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["setting", key],
    queryFn: async () => (await settingsTable.getValue<T>(key)) ?? fallback,
  });

  const mutation = useMutation({
    mutationFn: (value: T) => settingsTable.setValue(key, value),
    onSuccess: () => client.invalidateQueries({ queryKey: ["setting", key] }),
  });

  return {
    value: query.data ?? fallback,
    setValue: mutation.mutate,
    isLoading: query.isLoading,
  };
}
