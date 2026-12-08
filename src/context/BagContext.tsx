"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from "react";
import { COLLECTION, type Garment, type GarmentSize } from "@/data/collection";

export interface BagItem {
  garment: Garment;
  size: GarmentSize;
  quantity: number;
}

interface StoredBagEntry {
  id: string;
  size: GarmentSize;
  quantity: number;
}

const STORAGE_KEY = "subh-studio-bag-v1";
const BAG_CHANGE_EVENT = "subh-bag-change";

function subscribeBag(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(BAG_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(BAG_CHANGE_EVENT, callback);
  };
}

function getBagSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerBagSnapshot(): string {
  return "[]";
}

function writeBagEntries(entries: StoredBagEntry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new Event(BAG_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

interface BagContextValue {
  items: BagItem[];
  isOpen: boolean;
  totalCount: number;
  subtotal: number;
  addItem: (garment: Garment, size: GarmentSize) => void;
  removeItem: (garmentId: string, size: GarmentSize) => void;
  updateQuantity: (garmentId: string, size: GarmentSize, delta: number) => void;
  clearBag: () => void;
  openBag: () => void;
  closeBag: () => void;
}

const BagContext = createContext<BagContextValue | null>(null);

export function BagProvider({ children }: { children: React.ReactNode }) {
  const rawSnapshot = useSyncExternalStore(
    subscribeBag,
    getBagSnapshot,
    getServerBagSnapshot
  );
  const [isOpen, setIsOpen] = useState(false);

  const items = useMemo<BagItem[]>(() => {
    try {
      const parsed = JSON.parse(rawSnapshot) as StoredBagEntry[];
      return parsed
        .map((entry) => {
          const garment = COLLECTION.find((g) => g.id === entry.id);
          if (!garment || entry.quantity <= 0) return null;
          return { garment, size: entry.size, quantity: entry.quantity };
        })
        .filter((x): x is BagItem => x !== null);
    } catch {
      return [];
    }
  }, [rawSnapshot]);

  const addItem = useCallback(
    (garment: Garment, size: GarmentSize) => {
      const current: StoredBagEntry[] = items.map((item) => ({
        id: item.garment.id,
        size: item.size,
        quantity: item.quantity,
      }));
      const idx = current.findIndex((e) => e.id === garment.id && e.size === size);
      if (idx >= 0) {
        current[idx] = { ...current[idx], quantity: current[idx].quantity + 1 };
      } else {
        current.push({ id: garment.id, size, quantity: 1 });
      }
      writeBagEntries(current);
    },
    [items]
  );

  const removeItem = useCallback(
    (garmentId: string, size: GarmentSize) => {
      const next = items
        .filter((item) => !(item.garment.id === garmentId && item.size === size))
        .map((item) => ({
          id: item.garment.id,
          size: item.size,
          quantity: item.quantity,
        }));
      writeBagEntries(next);
    },
    [items]
  );

  const updateQuantity = useCallback(
    (garmentId: string, size: GarmentSize, delta: number) => {
      const next = items
        .map((item) => {
          if (item.garment.id === garmentId && item.size === size) {
            const qty = item.quantity + delta;
            return qty > 0
              ? { id: item.garment.id, size: item.size, quantity: qty }
              : null;
          }
          return {
            id: item.garment.id,
            size: item.size,
            quantity: item.quantity,
          };
        })
        .filter((x): x is StoredBagEntry => x !== null);
      writeBagEntries(next);
    },
    [items]
  );

  const clearBag = useCallback(() => writeBagEntries([]), []);
  const openBag = useCallback(() => setIsOpen(true), []);
  const closeBag = useCallback(() => setIsOpen(false), []);

  const totalCount = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.garment.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      totalCount,
      subtotal,
      addItem,
      removeItem,
      updateQuantity,
      clearBag,
      openBag,
      closeBag,
    }),
    [
      items,
      isOpen,
      totalCount,
      subtotal,
      addItem,
      removeItem,
      updateQuantity,
      clearBag,
      openBag,
      closeBag,
    ]
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error("useBag must be used within BagProvider");
  return ctx;
}
