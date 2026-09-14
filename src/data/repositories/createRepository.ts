import type { EntityTable } from "@/data/persistence/Database";

export interface Repository<T> {
  list(): Promise<T[]>;
  get(id: string): Promise<T | undefined>;
  save(item: T): Promise<T>;
  saveMany(items: T[]): Promise<T[]>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

export function createRepository<T extends { id: string }>(
  table: EntityTable<T>,
): Repository<T> {
  return {
    list: () => table.getAll(),
    get: (id) => table.getById(id),
    async save(item) {
      await table.put(item);
      return item;
    },
    async saveMany(items) {
      await table.bulkPut(items);
      return items;
    },
    remove: (id) => table.delete(id),
    clear: () => table.clear(),
  };
}
