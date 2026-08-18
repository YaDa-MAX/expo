import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { Gear, InventoryItem } from '../domain/types';

const STORAGE_KEY = 'passgenau.inventory.v1';

export type NewGear = Omit<Gear, 'id'> & { catalogId?: string | null };

interface InventoryContextValue {
  items: InventoryItem[];
  /** False until the saved inventory has been read from disk. */
  ready: boolean;
  add(gear: NewGear): Promise<InventoryItem>;
  addFromCatalog(item: Gear): Promise<InventoryItem>;
  update(id: string, patch: Partial<Omit<InventoryItem, 'id'>>): Promise<void>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * The inventory lives entirely on the device: no account, no server, no sync.
 * That is what keeps the app free — and what makes losing the device the only
 * way to lose the data, which the Info screen says out loud.
 */
export function InventoryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed as InventoryItem[]);
      })
      .catch(() => {
        // A corrupt or unreadable store must not block the app; start empty.
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * Übernimmt die Änderung sofort in den Zustand und schreibt sie danach auf
   * das Gerät. Schlägt das Schreiben fehl, bleibt die Änderung für diese
   * Sitzung bestehen — verloren wäre sie erst beim nächsten Start. Deshalb
   * meldet die Funktion den Fehler, statt ihn an die Oberfläche zu werfen: dort
   * gäbe es nichts, was ein Nutzer dagegen tun könnte.
   */
  const persist = useCallback(async (next: InventoryItem[]) => {
    setItems(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.warn(
        'Der Bestand konnte nicht auf dem Gerät gespeichert werden, vermutlich ist kein Speicherplatz ' +
          'mehr frei. Die Änderung gilt für diese Sitzung; damit sie erhalten bleibt, schaffe Platz und ' +
          `trage sie erneut ein. Ursache: ${String(error)}`,
      );
    }
  }, []);

  const value = useMemo<InventoryContextValue>(() => {
    async function add(gear: NewGear) {
      const item: InventoryItem = {
        ...gear,
        id: createId(),
        catalogId: gear.catalogId ?? null,
        addedAt: Date.now(),
      };
      await persist([...items, item]);
      return item;
    }

    return {
      items,
      ready,
      add,
      addFromCatalog: (item) => add({ ...item, catalogId: item.id }),
      update: (id, patch) =>
        persist(items.map((item) => (item.id === id ? { ...item, ...patch, id: item.id } : item))),
      remove: (id) => persist(items.filter((item) => item.id !== id)),
      clear: () => persist([]),
    };
  }, [items, persist, ready]);

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory(): InventoryContextValue {
  const context = useContext(InventoryContext);
  if (!context)
    throw new Error('useInventory muss innerhalb von <InventoryProvider> verwendet werden.');
  return context;
}
