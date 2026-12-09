"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { COLLECTION, type Garment } from "@/data/collection";
import { getGsap } from "@/lib/gsap";

interface LookbookSectionProps {
  onSelectGarment: (garment: Garment) => void;
}

export function LookbookSection({ onSelectGarment }: LookbookSectionProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  // Signed normalized offset (-0.5..+0.5): <0 when scrolling up to prev, >0 when scrolling down to next
  const [scrollOffset, setScrollOffset] = useState(0);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const { gsap, ScrollTrigger } = getGsap();

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.25,
        onUpdate: (self) => {
          const total = COLLECTION.length - 1;
          const exact = self.progress * total;
          const idx = Math.min(total, Math.max(0, Math.round(exact)));
          setActiveIndex(idx);
          setScrollOffset(exact - idx);
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const current = COLLECTION[activeIndex];
  const prevPiece = activeIndex > 0 ? COLLECTION[activeIndex - 1] : null;
  const nextPiece =
    activeIndex < COLLECTION.length - 1 ? COLLECTION[activeIndex + 1] : null;

  const prevApproach = scrollOffset < 0 ? Math.min(1, -scrollOffset * 2) : 0;
  const nextApproach = scrollOffset > 0 ? Math.min(1, scrollOffset * 2) : 0;

  return (
    <section
      id="lookbook"
      ref={wrapperRef}
      className="relative w-full h-[420vh] bg-[#ebe7e1]"
    >
      {/* Sticky full-viewport stage on BOTH mobile and desktop — scroll up & down changes layer */}
      <div className="sticky top-0 h-[100svh] supports-[height:100dvh]:h-[100dvh] w-full overflow-hidden flex flex-col justify-between pt-14 pb-4 sm:pt-16 sm:pb-5 md:py-14 px-5 sm:px-8 lg:px-10">
        <div className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 md:items-center gap-2 md:gap-4 relative">
          {/* Left Editorial Column */}
          <div className="md:col-span-4 z-20 flex flex-col justify-between md:h-[76vh] shrink-0">
            <div>
              <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#8b867f] mb-1 md:mb-3">
                Try it on
              </p>
              <h2 className="font-serif text-[clamp(1.85rem,4.1vw,3.5rem)] leading-[0.95] tracking-[-0.02em] text-[#171614]">
                <span className="block">One man,</span>
                <span className="block italic text-[#5c5852]">eight pieces.</span>
              </h2>
              <p className="text-[11px] md:text-[12px] leading-[1.5] text-[#5c5852] mt-1.5 md:mt-4 max-w-[285px]">
                Scroll up or down, and the neighboring look glides onto him. Same
                trousers, same trainers; only the top layer changes.
              </p>
            </div>

            {/* Bottom-Left Active Piece Readout (Desktop) */}
            <div className="hidden md:block">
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
          <div className="flex-1 min-h-0 -mx-5 sm:-mx-8 md:mx-0 md:col-span-8 relative md:h-[78vh] flex items-center justify-center z-10 overflow-visible">
            {/* Left End Ghost Model: anchored at far-left edge on mobile, cleanly left-flanked inside 8-col stage on desktop */}
            {prevPiece && (
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute left-0 bottom-0 h-[66%] sm:h-[70%] md:h-[74%] aspect-[3/4] -translate-x-[46%] md:translate-x-0 z-0"
              >
                <div
                  className="relative w-full h-full transition-transform duration-150 ease-out"
                  style={{
                    opacity: 0.24 + prevApproach * 0.26,
                    transform: `translate3d(${prevApproach * 30}px, 0, 0) scale(${
                      0.92 + prevApproach * 0.08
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

            {/* Right End Ghost Model: anchored at far-right edge on mobile, cleanly right-flanked inside 8-col stage on desktop */}
            {nextPiece && (
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute right-0 bottom-0 h-[66%] sm:h-[70%] md:h-[74%] aspect-[3/4] translate-x-[46%] md:translate-x-0 z-0"
              >
                <div
                  className="relative w-full h-full transition-transform duration-150 ease-out"
                  style={{
                    opacity: 0.24 + nextApproach * 0.26,
                    transform: `translate3d(${-nextApproach * 30}px, 0, 0) scale(${
                      0.92 + nextApproach * 0.08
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
            {COLLECTION.map((item, i) => (
              <div
                key={item.id}
                className={`absolute inset-x-10 sm:inset-x-16 md:inset-x-24 inset-y-0 flex items-center justify-center transition-opacity duration-350 ease-out z-10 ${
                  i === activeIndex
                    ? "opacity-100 pointer-events-auto"
                    : "opacity-0 pointer-events-none"
                }`}
              >
                <Image
                  src={item.lookbookImage}
                  alt={`Model wearing ${item.title} ${item.colorway}`}
                  fill
                  sizes="(max-width: 768px) 75vw, 38vw"
                  preload={i === 0}
                  className="object-contain object-bottom drop-shadow-[0_14px_24px_rgba(23,22,20,0.10)]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Bottom Active Piece Bar (Scroll-only — always visible inside 100dvh/100svh) */}
        <div className="md:hidden pt-2.5 pb-0.5 border-t border-[#171614]/10 flex items-end justify-between gap-3 shrink-0 z-20 bg-[#ebe7e1]">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6e6a64] tabular-nums">
              {current.indexLabel}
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
      </div>
    </section>
  );
}
