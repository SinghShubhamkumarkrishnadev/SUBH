"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import type { Garment, GarmentSize } from "@/data/collection";

export interface BagItem {
  garment: Garment;
  size: GarmentSize;
  quantity: number;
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
  const [items, setItems] = useState<BagItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addItem = useCallback((garment: Garment, size: GarmentSize) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.garment.id === garment.id && item.size === size
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { garment, size, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((garmentId: string, size: GarmentSize) => {
    setItems((prev) =>
      prev.filter((item) => !(item.garment.id === garmentId && item.size === size))
    );
  }, []);

  const updateQuantity = useCallback(
    (garmentId: string, size: GarmentSize, delta: number) => {
      setItems((prev) =>
        prev
          .map((item) => {
            if (item.garment.id === garmentId && item.size === size) {
              const nextQty = item.quantity + delta;
              return nextQty > 0 ? { ...item, quantity: nextQty } : null;
            }
            return item;
          })
          .filter((x): x is BagItem => x !== null)
      );
    },
    []
  );

  const clearBag = useCallback(() => setItems([]), []);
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
    [items, isOpen, totalCount, subtotal, addItem, removeItem, updateQuantity, clearBag, openBag, closeBag]
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error("useBag must be used within BagProvider");
  return ctx;
}
