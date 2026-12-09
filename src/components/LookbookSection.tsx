"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { COLLECTION, type Garment } from "@/data/collection";

interface LookbookSectionProps {
  onSelectGarment: (garment: Garment) => void;
}

export function LookbookSection({ onSelectGarment }: LookbookSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const gestureRef = useRef<{
    active: boolean;
    pointerType: "touch" | "mouse" | null;
    startX: number;
    startY: number;
    lockedAxis: "x" | "y" | null;
  }>({
    active: false,
    pointerType: null,
    startX: 0,
    startY: 0,
    lockedAxis: null,
  });

  const applyResistantDrag = (rawDx: number) => {
    const atStartEdge = activeIndex === 0 && rawDx > 0;
    const atEndEdge = activeIndex === COLLECTION.length - 1 && rawDx < 0;
    const clamped =
      atStartEdge || atEndEdge ? rawDx * 0.22 : Math.max(-220, Math.min(220, rawDx));
    setDragX(clamped);
  };

  const finishSwipe = (finalDx: number) => {
    const SWIPE_THRESHOLD = 42;
    if (finalDx <= -SWIPE_THRESHOLD && activeIndex < COLLECTION.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else if (finalDx >= SWIPE_THRESHOLD && activeIndex > 0) {
      setActiveIndex((prev) => prev - 1);
    }
    gestureRef.current.active = false;
    gestureRef.current.pointerType = null;
    gestureRef.current.lockedAxis = null;
    setIsDragging(false);
    setDragX(0);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    if (!t) return;
    gestureRef.current = {
      active: true,
      pointerType: "touch",
      startX: t.clientX,
      startY: t.clientY,
      lockedAxis: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const g = gestureRef.current;
    if (!g.active || g.pointerType !== "touch") return;
    const t = e.touches[0];
    if (!t) return;

    const dx = t.clientX - g.startX;
    const dy = t.clientY - g.startY;

    if (g.lockedAxis === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      g.lockedAxis = Math.abs(dx) > Math.abs(dy) * 1.05 ? "x" : "y";
      if (g.lockedAxis === "x") setIsDragging(true);
    }

    if (g.lockedAxis === "x") {
      applyResistantDrag(dx);
    }
  };

  const handleTouchEnd = () => {
    const g = gestureRef.current;
    if (!g.active || g.pointerType !== "touch") return;
    finishSwipe(dragX);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    gestureRef.current = {
      active: true,
      pointerType: "mouse",
      startX: e.clientX,
      startY: e.clientY,
      lockedAxis: "x",
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const g = gestureRef.current;
    if (!g.active || g.pointerType !== "mouse") return;
    applyResistantDrag(e.clientX - g.startX);
  };

  const handleMouseUp = () => {
    const g = gestureRef.current;
    if (!g.active || g.pointerType !== "mouse") return;
    finishSwipe(dragX);
  };

  const current = COLLECTION[activeIndex];
  const prevPiece = activeIndex > 0 ? COLLECTION[activeIndex - 1] : null;
  const nextPiece =
    activeIndex < COLLECTION.length - 1 ? COLLECTION[activeIndex + 1] : null;

  const dragProgress = Math.max(-1, Math.min(1, dragX / 150));
  const prevApproach = dragProgress > 0 ? dragProgress : 0;
  const nextApproach = dragProgress < 0 ? -dragProgress : 0;

  return (
    <section
      id="lookbook"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="relative w-full h-[100svh] supports-[height:100dvh]:h-[100dvh] md:h-auto md:min-h-[86vh] bg-[#ebe7e1] overflow-hidden touch-pan-y select-none cursor-grab active:cursor-grabbing flex flex-col justify-between pt-14 pb-4 sm:pt-16 sm:pb-5 md:py-16 px-5 sm:px-8 lg:px-10"
    >
      <div className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 md:items-center gap-2 md:gap-4 relative">
        {/* Left Editorial Column */}
        <div className="md:col-span-4 z-20 flex flex-col justify-between md:h-[74vh] shrink-0 pointer-events-none">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#8b867f] mb-1 md:mb-3">
              Try it on
            </p>
            <h2 className="font-serif text-[clamp(1.85rem,4.1vw,3.5rem)] leading-[0.95] tracking-[-0.02em] text-[#171614]">
              <span className="block">One man,</span>
              <span className="block italic text-[#5c5852]">eight pieces.</span>
            </h2>
            <p className="text-[11px] md:text-[12px] leading-[1.5] text-[#5c5852] mt-1.5 md:mt-4 max-w-[285px]">
              Swipe left or right across him to change looks. Same trousers, same
              trainers; only the top layer changes.
            </p>
          </div>

          {/* Bottom-Left Active Piece Readout (Desktop) */}
          <div className="hidden md:block pointer-events-auto">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#6e6a64] tabular-nums mb-2">
              {current.indexLabel}
            </p>
            <h3 className="font-serif text-[2rem] leading-[0.98] text-[#171614]">
              <span className="block">{current.title}</span>
              <span className="block italic text-[#5c5852]">
                {current.colorway}
              </span>
            </h3>
            <div className="mt-4 flex items-center gap-4">
              <span className="font-mono text-[12px] tabular-nums text-[#171614]">
                ${current.price}
              </span>
              <button
                type="button"
                onClick={() => onSelectGarment(current)}
                className="px-4 py-1.5 rounded-full bg-[#171614] hover:bg-[#2a2826] text-[#ebe7e1] text-[11px] font-medium transition-colors cursor-pointer"
              >
                View piece
              </button>
            </div>
          </div>
        </div>

        {/* Visual Stage: Full-Bleed Edge-to-Edge on Mobile, 8 Columns on Desktop */}
        <div className="flex-1 min-h-0 -mx-5 sm:-mx-8 md:mx-0 md:col-span-8 relative md:h-[76vh] flex items-center justify-center z-10 overflow-visible pointer-events-none">
          {/* Left End Ghost Model: enters from left edge when user swipes RIGHT */}
          {prevPiece && (
            <div
              aria-hidden="true"
              className="absolute left-0 bottom-0 h-[66%] sm:h-[70%] md:h-[74%] aspect-[3/4] -translate-x-[46%] md:translate-x-0 z-0"
            >
              <div
                className={`relative w-full h-full ${
                  isDragging ? "" : "transition-all duration-300 ease-out"
                }`}
                style={{
                  opacity: 0.24 + prevApproach * 0.48,
                  transform: `translate3d(${prevApproach * 58}px, 0, 0) scale(${
                    0.92 + prevApproach * 0.1
                  })`,
                }}
              >
                <Image
                  src={prevPiece.lookbookImage}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 220px, 320px"
                  className="object-contain object-bottom"
                />
              </div>
            </div>
          )}

          {/* Right End Ghost Model: enters from right edge when user swipes LEFT */}
          {nextPiece && (
            <div
              aria-hidden="true"
              className="absolute right-0 bottom-0 h-[66%] sm:h-[70%] md:h-[74%] aspect-[3/4] translate-x-[46%] md:translate-x-0 z-0"
            >
              <div
                className={`relative w-full h-full ${
                  isDragging ? "" : "transition-all duration-300 ease-out"
                }`}
                style={{
                  opacity: 0.24 + nextApproach * 0.48,
                  transform: `translate3d(${-nextApproach * 58}px, 0, 0) scale(${
                    0.92 + nextApproach * 0.1
                  })`,
                }}
              >
                <Image
                  src={nextPiece.lookbookImage}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 220px, 320px"
                  className="object-contain object-bottom"
                />
              </div>
            </div>
          )}

          {/* Centered Hero Transparent Model Man */}
          <div
            className={`absolute inset-x-10 sm:inset-x-16 md:inset-x-24 inset-y-0 z-10 ${
              isDragging ? "" : "transition-transform duration-300 ease-out"
            }`}
            style={{
              transform: `translate3d(${dragX * 0.42}px, 0, 0) scale(${
                1 - Math.abs(dragProgress) * 0.04
              })`,
            }}
          >
            {COLLECTION.map((item, i) => (
              <div
                key={item.id}
                className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ease-out ${
                  i === activeIndex
                    ? "opacity-100"
                    : "opacity-0"
                }`}
                style={{
                  opacity:
                    i === activeIndex
                      ? 1 - Math.abs(dragProgress) * 0.35
                      : 0,
                }}
              >
                <Image
                  src={item.lookbookImage}
                  alt={`Model wearing ${item.title} ${item.colorway}`}
                  fill
                  sizes="(max-width: 768px) 75vw, 38vw"
                  preload={i === 0}
                  draggable={false}
                  className="object-contain object-bottom drop-shadow-[0_14px_24px_rgba(23,22,20,0.10)]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Active Piece Bar (Swipe-only — no Previous/Next buttons) */}
      <div className="md:hidden pt-2.5 pb-0.5 border-t border-[#171614]/10 flex items-end justify-between gap-3 shrink-0 z-20 bg-[#ebe7e1]">
        <div>
          <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6e6a64] tabular-nums">
            {current.indexLabel} · SWIPE L / R
          </p>
          <p className="font-serif text-[1.5rem] leading-tight text-[#171614]">
            {current.title}{" "}
            <span className="italic text-[#5c5852]">{current.colorway}</span>
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 pb-0.5">
          <span className="font-mono text-[11.5px] tabular-nums text-[#171614]">
            ${current.price}
          </span>
          <button
            type="button"
            onClick={() => onSelectGarment(current)}
            className="px-3.5 py-1.5 rounded-full bg-[#171614] text-[#ebe7e1] text-[11px] font-medium cursor-pointer"
          >
            View piece
          </button>
        </div>
      </div>
    </section>
  );
}
