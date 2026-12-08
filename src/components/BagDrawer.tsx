"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { X, Minus, Plus, ArrowRight, Check } from "lucide-react";
import { useBag } from "@/context/BagContext";

const FREE_SHIPPING_THRESHOLD = 250;

export function BagDrawer() {
  const { items, isOpen, totalCount, subtotal, updateQuantity, removeItem, clearBag, closeBag } =
    useBag();
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBag();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeBag]);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      clearBag();
      setCheckedOut(false);
      closeBag();
    }, 1800);
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        onClick={closeBag}
        className="absolute inset-0 bg-[#13110f]/35 backdrop-blur-[2px]"
      />

      {/* Slide-over panel */}
      <aside
        role="dialog"
        aria-label="Shopping Bag"
        className={`absolute top-0 right-0 bottom-0 w-full max-w-[420px] bg-[#ebe7e1] text-[#171614] border-l border-[#171614]/12 flex flex-col transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 h-14 border-b border-[#171614]/10">
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#6e6a64]">
              Your Bag
            </span>
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#171614] text-[#ebe7e1] font-mono text-[10px] tabular-nums">
              {totalCount}
            </span>
          </div>
          <button
            type="button"
            onClick={closeBag}
            aria-label="Close bag"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6e2dc] hover:bg-[#ddd8d0] text-[11px] text-[#171614] transition-colors cursor-pointer"
          >
            <span>Close</span>
            <X className="w-3 h-3" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 py-3.5 border-b border-[#171614]/10 bg-[#e7e2df]/60">
          <p className="text-[11px] text-[#6e6a64] mb-2">
            {remaining === 0 && subtotal > 0
              ? "Complimentary studio courier shipping unlocked."
              : `Add $${remaining} more for free shipping over $${FREE_SHIPPING_THRESHOLD}.`}
          </p>
          <div className="h-[2px] w-full bg-[#171614]/10 overflow-hidden rounded-full">
            <div
              className="h-full bg-[#171614] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {checkedOut ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-10 h-10 rounded-full bg-[#171614] text-[#ebe7e1] flex items-center justify-center mb-4">
                <Check className="w-4 h-4" />
              </div>
              <p className="font-serif text-2xl text-[#171614]">Order reserved</p>
              <p className="text-xs text-[#6e6a64] mt-1.5 max-w-[240px]">
                Thank you. Your SUBH Studio reservation is confirmed — dispatch
                details will follow shortly.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <p className="font-serif text-2xl text-[#171614]">
                The bag is <span className="italic text-[#6e6a64]">empty.</span>
              </p>
              <p className="text-xs text-[#6e6a64] mt-2 max-w-[230px]">
                Lift any piece off the Autumn 26 rail to inspect its cut and select a size.
              </p>
            </div>
          ) : (
            items.map(({ garment, size, quantity }) => (
              <div
                key={`${garment.id}-${size}`}
                className="flex gap-4 pb-5 border-b border-[#171614]/10 last:border-b-0"
              >
                <div className="relative w-20 h-24 rounded-lg bg-[#e6e2dc] shrink-0 overflow-hidden flex items-center justify-center p-1.5">
                  <Image
                    src={garment.frontImage}
                    alt={`${garment.title} ${garment.colorway}`}
                    width={90}
                    height={115}
                    className="object-contain w-full h-full garment-shadow-soft"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-serif text-lg leading-tight text-[#171614]">
                          {garment.title}{" "}
                          <span className="italic text-[#6e6a64]">{garment.colorway}</span>
                        </p>
                        <p className="text-[11px] font-mono text-[#6e6a64] mt-1">
                          Size {size} · {garment.category}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#171614]">
                        ${garment.price * quantity}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-full border border-[#171614]/15 bg-[#e6e2dc]/70">
                      <button
                        type="button"
                        onClick={() => updateQuantity(garment.id, size, -1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#6e6a64] hover:text-[#171614] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 font-mono text-[11px] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(garment.id, size, 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#6e6a64] hover:text-[#171614] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(garment.id, size)}
                      className="text-[11px] text-[#6e6a64] hover:text-[#171614] underline underline-offset-4 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer summary */}
        {items.length > 0 && !checkedOut && (
          <div className="px-6 py-5 border-t border-[#171614]/12 bg-[#e7e2df]/80 space-y-3.5">
            <div className="flex items-center justify-between text-xs text-[#6e6a64]">
              <span>Shipping</span>
              <span>{remaining === 0 ? "Complimentary" : "Calculated at checkout"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.14em] font-mono text-[#6e6a64]">
                Subtotal
              </span>
              <span className="font-mono text-sm tabular-nums font-medium text-[#171614]">
                ${subtotal}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-11 rounded-full bg-[#171614] hover:bg-[#2a2826] text-[#ebe7e1] px-5 flex items-center justify-between text-xs font-medium transition-colors cursor-pointer"
            >
              <span>Continue to checkout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
